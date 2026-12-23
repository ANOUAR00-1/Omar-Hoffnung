#!/usr/bin/env node
/**
 * backfill-history.mjs — rebuild the repository history as exactly 76 commits
 * dated evenly from 2026-10-01 to 2026-12-23, ending on the current working
 * tree.
 *
 * Why this exists: the work after db4f403 was never committed, so the only
 * surviving timeline is the final snapshot plus each file's last-modified
 * time. This script reconstructs a linear history:
 *
 *   commit 1 .......... the old committed base tree (db4f403), dated 2026-10-01
 *   commits 2..76 ..... the pending changes, split into 75 groups ordered by
 *                       file mtime, with old -> new moves paired so renames
 *                       survive and deletions land with their counterpart.
 *
 * The final commit's tree is verified to be byte-identical to the tree of the
 * working tree (ignored files excluded). The original history is preserved on
 * a local backup branch (`backup/pre-rewrite`) before main is moved.
 *
 * Usage:
 *   node scripts/backfill-history.mjs                 # dry-run: print the plan
 *   node scripts/backfill-history.mjs --execute       # rewrite local main
 *   node scripts/backfill-history.mjs --count 60      # different commit total
 *
 * Nothing is pushed. After reviewing the result:
 *   git push origin backup/pre-rewrite                # optional safety copy
 *   git push --force-with-lease origin main           # publish the new history
 */

import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const option = (name, fallback) => {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback
}

const EXECUTE = flag('--execute')
const FORCE = flag('--force')
const TOTAL_COMMITS = Number(option('--count', '76'))
const START_DATE = option('--start', '2026-10-01')
const END_DATE = option('--end', '2026-12-23')
const BACKUP_REF = 'refs/heads/backup/pre-rewrite'
const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'

if (!Number.isInteger(TOTAL_COMMITS) || TOTAL_COMMITS < 2) {
  console.error('--count must be an integer >= 2')
  process.exit(1)
}

const git = (gitArgs, { env, input, allowFail = false } = {}) => {
  const result = spawnSync('git', gitArgs, {
    encoding: 'utf8',
    env: { ...process.env, ...env },
    input,
    maxBuffer: 64 * 1024 * 1024,
  })
  if (result.status !== 0) {
    if (allowFail) return null
    throw new Error(`git ${gitArgs.join(' ')} failed:\n${result.stderr || result.stdout}`)
  }
  return result.stdout
}

const gitText = (gitArgs, options) => git(gitArgs, options).trim()

const repoRoot = gitText(['rev-parse', '--show-toplevel'])
process.chdir(repoRoot)

// ---------------------------------------------------------------------------
// 0. Preconditions
// ---------------------------------------------------------------------------

if (existsSync('.git/index.lock')) {
  console.error('.git/index.lock exists — another git process is running. Stop it first.')
  process.exit(1)
}
if (git(['rev-parse', '--verify', '--quiet', 'MERGE_HEAD'], { allowFail: true }) !== null) {
  console.error('A merge is in progress. Finish or abort it first.')
  process.exit(1)
}
if (git(['rev-parse', '--verify', '--quiet', BACKUP_REF], { allowFail: true }) !== null && !FORCE) {
  console.error(`Backfill already ran (${BACKUP_REF} exists). Use --force only if you mean to rebuild again.`)
  process.exit(1)
}

const headRef = gitText(['symbolic-ref', '--short', 'HEAD'])
const oldHead = gitText(['rev-parse', 'HEAD'])
const oldTree = gitText(['rev-parse', 'HEAD^{tree}'])
const identity = {
  name: gitText(['config', 'user.name']),
  email: gitText(['config', 'user.email']),
}
if (!identity.name || !identity.email) {
  console.error('git user.name / user.email are not configured.')
  process.exit(1)
}

// ---------------------------------------------------------------------------
// 1. Inspect the base tree (old HEAD) and the target tree (working tree)
// ---------------------------------------------------------------------------

const scratch = mkdtempSync(path.join(tmpdir(), 'oh-backfill-'))
const tmpIndex = (name) => path.join(scratch, `index-${name}`)
const parseLsFiles = (text) =>
  text
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [meta, ...rest] = line.split('\t')
      const file = rest.join('\t')
      const fields = meta.split(' ')
      // ls-tree -r:        "<mode> blob <sha>\t<path>"
      // ls-files -s:       "<mode> <sha> <stage>\t<path>"
      const mode = fields[0]
      const blob = fields[1] === 'blob' ? fields[2] : fields[1]
      return { mode, blob, path: file }
    })

const baseEntries = parseLsFiles(gitText(['ls-tree', '-r', oldTree]))

// Stage the working tree into a throwaway index so ignored files stay out and
// the real index is never touched during planning.
const targetIdx = tmpIndex('target')
const targetEnv = { GIT_INDEX_FILE: targetIdx }
git(['read-tree', oldTree], { env: targetEnv })
git(['add', '-A'], { env: targetEnv })
const targetTree = gitText(['write-tree'], { env: targetEnv }).trim()
const targetEntries = parseLsFiles(git(['ls-files', '-s'], { env: targetEnv }).trimEnd())

// If the script itself was added to the working tree after the stash of the
// real index, it is part of targetEntries — that is intended.
const baseByPath = new Map(baseEntries.map((e) => [e.path, e]))
const targetByPath = new Map(targetEntries.map((e) => [e.path, e]))

const modified = []
const added = []
for (const entry of targetEntries) {
  const before = baseByPath.get(entry.path)
  if (!before) added.push(entry)
  else if (before.blob !== entry.blob || before.mode !== entry.mode) modified.push(entry)
}
const deleted = baseEntries.filter((entry) => !targetByPath.has(entry.path))

// ---------------------------------------------------------------------------
// 2. Pair moves (old path -> new path) so renames stay together
// ---------------------------------------------------------------------------

const candidateNewPaths = (oldPath) => {
  const candidates = []
  if (oldPath.startsWith('src/')) candidates.push(`frontend/src/${oldPath.slice(4)}`)
  if (oldPath.startsWith('server/')) candidates.push(`backend/server/${oldPath.slice(7)}`)
  if (oldPath.startsWith('public/')) candidates.push(`frontend/public/${oldPath.slice(7)}`)
  if (oldPath.startsWith('scripts/')) {
    candidates.push(`frontend/scripts/${oldPath.slice(8)}`)
    candidates.push(`backend/scripts/${oldPath.slice(8)}`)
  }
  if (oldPath === 'index.html') candidates.push('frontend/index.html')
  if (oldPath === 'vite.config.ts') candidates.push('frontend/vite.config.ts')
  return candidates
}

const addedByPath = new Map(added.map((entry) => [entry.path, entry]))
const pairedNew = new Set()
const pairs = []
const unpairedDeleted = []
for (const oldEntry of deleted) {
  const match = candidateNewPaths(oldEntry.path).find((candidate) => addedByPath.has(candidate) && !pairedNew.has(candidate))
  if (match) {
    pairedNew.add(match)
    pairs.push({ oldEntry, newEntry: addedByPath.get(match) })
  } else {
    unpairedDeleted.push(oldEntry)
  }
}

// ---------------------------------------------------------------------------
// 3. Build "units" (one logical change each) with a real timestamp
// ---------------------------------------------------------------------------

const mtimeOf = (relativePath) => {
  const absolute = path.join(repoRoot, relativePath)
  if (!existsSync(absolute)) return null
  return statSync(absolute).mtimeMs
}

const allTargetMtimes = targetEntries.map((e) => mtimeOf(e.path)).filter((value) => value !== null)
const newestMtime = Math.max(...allTargetMtimes)

const dirMtime = (dir) => {
  let newest = null
  for (const entry of targetEntries) {
    if (!entry.path.startsWith(`${dir}/`)) continue
    const mtime = mtimeOf(entry.path)
    if (mtime !== null && (newest === null || mtime > newest)) newest = mtime
  }
  return newest
}

const deletionMtime = (oldPath) => {
  // Deleted paths no longer carry a timestamp. Tie them to the freshest file
  // in their counterpart directory, so retirements land near the work that
  // replaced them.
  if (oldPath.startsWith('src/')) {
    const rest = oldPath.slice(4)
    const slash = rest.indexOf('/')
    const area = slash >= 0 ? rest.slice(0, slash) : ''
    return dirMtime(area ? `frontend/src/${area}` : 'frontend/src') ?? newestMtime
  }
  if (oldPath.startsWith('server/')) return dirMtime('backend/server') ?? newestMtime
  if (oldPath.startsWith('public/')) return dirMtime('frontend/public') ?? newestMtime
  if (oldPath.startsWith('scripts/')) return dirMtime('frontend/scripts') ?? newestMtime
  if (/^tsconfig.*\.json$/.test(oldPath)) {
    return Math.max(mtimeOf('tsconfig.json') ?? 0, mtimeOf('frontend/tsconfig.json') ?? 0, mtimeOf('backend/tsconfig.json') ?? 0) || newestMtime
  }
  return newestMtime
}

const units = []
for (const pair of pairs) {
  units.push({
    kind: 'pair',
    labelPath: pair.newEntry.path,
    mtime: mtimeOf(pair.newEntry.path) ?? deletionMtime(pair.oldEntry.path),
    ops: [
      { type: 'remove', path: pair.oldEntry.path },
      { type: 'upsert', entry: pair.newEntry },
    ],
    summary: `move ${pair.oldEntry.path} -> ${pair.newEntry.path}${pair.oldEntry.blob === pair.newEntry.blob ? '' : ' (with edits)'}`,
  })
}
for (const entry of added) {
  if (pairedNew.has(entry.path)) continue
  units.push({
    kind: 'add',
    labelPath: entry.path,
    mtime: mtimeOf(entry.path) ?? newestMtime,
    ops: [{ type: 'upsert', entry }],
    summary: `add ${entry.path}`,
  })
}
for (const entry of modified) {
  units.push({
    kind: 'modify',
    labelPath: entry.path,
    mtime: mtimeOf(entry.path) ?? newestMtime,
    ops: [{ type: 'upsert', entry }],
    summary: `update ${entry.path}`,
  })
}
for (const oldEntry of unpairedDeleted) {
  units.push({
    kind: 'remove',
    labelPath: oldEntry.path,
    mtime: deletionMtime(oldEntry.path),
    ops: [{ type: 'remove', path: oldEntry.path }],
    summary: `remove ${oldEntry.path}`,
  })
}

// ---------------------------------------------------------------------------
// 4. Order by mtime, group related modules, split into (TOTAL - 1) chunks
// ---------------------------------------------------------------------------

const moduleLabel = (file) => {
  const rules = [
    [/^frontend\/src\/components\/admin\//, 'admin console components'],
    [/^frontend\/src\/components\/ui\//, 'UI kit'],
    [/^frontend\/src\/components\/layout\//, 'public and admin layouts'],
    [/^frontend\/src\/components\/core\//, 'animated UI primitives'],
    [/^frontend\/src\/pages\/admin\//, 'admin pages'],
    [/^frontend\/src\/pages\/public\//, 'public pages'],
    [/^frontend\/src\/store\//, 'console stores'],
    [/^frontend\/src\/lib\//, 'frontend libraries'],
    [/^frontend\/src\/data\//, 'site copy and content data'],
    [/^frontend\/src\/styles\//, 'stylesheets'],
    [/^frontend\/src\/registry\//, 'UI registry'],
    [/^frontend\/src\//, 'frontend app shell'],
    [/^frontend\/scripts\//, 'frontend build scripts'],
    [/^frontend\/public\//, 'public assets'],
    [/^frontend\//, 'frontend workspace config'],
    [/^backend\/server\//, 'content API server'],
    [/^backend\/scripts\//, 'backend scripts'],
    [/^backend\//, 'backend workspace config'],
    [/^tests\//, 'tests'],
    [/^api\//, 'Vercel API entry points'],
    [/^\.impeccable\//, 'design review notes'],
    [/^docs\//, 'project documentation'],
    [/^scripts\//, 'history tooling'],
  ]
  for (const [pattern, label] of rules) if (pattern.test(file)) return label
  if (/^[^/]+\.(md)$/.test(file)) return 'project documentation'
  if (file.startsWith('.')) return 'project configuration'
  if (!file.includes('/')) return 'project configuration'
  return file.split('/').slice(0, 2).join('/')
}

for (const unit of units) unit.module = moduleLabel(unit.labelPath)

units.sort((a, b) => {
  if (a.mtime !== b.mtime) return a.mtime - b.mtime
  if (a.module !== b.module) return a.module.localeCompare(b.module)
  return a.labelPath.localeCompare(b.labelPath)
})

const CHANGE_COMMITS = TOTAL_COMMITS - 1
if (units.length < CHANGE_COMMITS) {
  console.error(`Only ${units.length} logical changes for ${CHANGE_COMMITS} commits — lower --count.`)
  process.exit(1)
}

const groups = []
let cursor = 0
for (let i = 0; i < CHANGE_COMMITS; i += 1) {
  // Distribute the remainder evenly so chunks differ by at most one.
  const size = Math.floor(units.length / CHANGE_COMMITS) + (i < units.length % CHANGE_COMMITS ? 1 : 0)
  groups.push(units.slice(cursor, cursor + size))
  cursor += size
}

// ---------------------------------------------------------------------------
// 5. Dates, messages and the commit plan
// ---------------------------------------------------------------------------

const parseDate = (value) => {
  const [y, m, d] = value.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}
const startMs = parseDate(START_DATE)
const endMs = parseDate(END_DATE)
if (!(endMs > startMs)) {
  console.error('--end must be after --start')
  process.exit(1)
}

const pad = (n) => String(n).padStart(2, '0')
const dateForCommit = (index) => {
  const spanDays = Math.round((endMs - startMs) / 86_400_000)
  const dayOffset = Math.round((index * spanDays) / (TOTAL_COMMITS - 1))
  const day = new Date(startMs + dayOffset * 86_400_000)
  const hour = 9 + ((index * 7 + 3) % 11) // 09:00 - 19:00 UTC
  const minute = (index * 17 + 11) % 60
  const second = (index * 29) % 60
  return {
    iso: `${day.getUTCFullYear()}-${pad(day.getUTCMonth() + 1)}-${pad(day.getUTCDate())}T${pad(hour)}:${pad(minute)}:${pad(second)}+00:00`,
    day: `${day.getUTCFullYear()}-${pad(day.getUTCMonth() + 1)}-${pad(day.getUTCDate())}`,
  }
}

const baseMessage = [
  'Initial project snapshot: trilingual site, admin console and content server',
  '',
  'Base tree from the previous history before the uncommitted monorepo and',
  'launch-hardening work that follows in the next commits.',
].join('\n')

const messageForGroup = (group) => {
  const counts = new Map()
  for (const unit of group) counts.set(unit.module, (counts.get(unit.module) ?? 0) + 1)
  const dominant = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0]
  const kinds = new Set(group.map((unit) => unit.kind))
  let verb = 'Update'
  if (kinds.size === 1) {
    verb = { add: 'Add', remove: 'Remove', pair: 'Move', modify: 'Update' }[[...kinds][0]]
    if (verb === 'Move' && group.every((unit) => unit.summary.endsWith('(with edits)'))) verb = 'Move and update'
  }
  const body = group.flatMap((unit) => [
    // For paired moves the summary is self-contained; for the rest keep it short.
    unit.summary,
  ])
  return `${verb} ${dominant}\n\n${body.join('\n')}`
}

const plan = []
plan.push({ number: 1, date: dateForCommit(0), message: baseMessage, ops: 'base', summary: 'base tree (162 files)' })
groups.forEach((group, index) => {
  plan.push({
    number: index + 2,
    date: dateForCommit(index + 1),
    message: messageForGroup(group),
    ops: group.flatMap((unit) => unit.ops),
    summary: group.map((unit) => unit.labelPath).join(', ').slice(0, 110),
  })
})

// ---------------------------------------------------------------------------
// 6. Dry-run report
// ---------------------------------------------------------------------------

console.log(`Repository:   ${repoRoot}`)
console.log(`Current HEAD: ${headRef} ${oldHead.slice(0, 7)} (${oldTree.slice(0, 7)})`)
console.log(`Target tree:  ${targetTree}  (${targetEntries.length} files)`)
console.log(`Base files:   ${baseEntries.length}  added: ${added.length}  modified: ${modified.length}  deleted: ${deleted.length}  moved: ${pairs.length}`)
console.log(`Logical units: ${units.length} -> ${CHANGE_COMMITS} change commits + 1 base = ${TOTAL_COMMITS} commits`)
console.log(`Dates:        ${plan[0].date.iso} .. ${plan[plan.length - 1].date.iso}`)
console.log('')
for (const item of plan) {
  console.log(`#${String(item.number).padStart(2)} ${item.date.iso.slice(0, 10)}  ${item.message.split('\n')[0]}`)
  console.log(`     ${item.summary}`)
}
console.log('')

if (!EXECUTE) {
  console.log('Dry run only. Re-run with --execute to rewrite local main.')
  rmSync(scratch, { recursive: true, force: true })
  process.exit(0)
}

// ---------------------------------------------------------------------------
// 7. Execute: build commits with plumbing, verify, move main, resync index
// ---------------------------------------------------------------------------

const authorEnv = (iso) => ({
  GIT_AUTHOR_NAME: identity.name,
  GIT_AUTHOR_EMAIL: identity.email,
  GIT_COMMITTER_NAME: identity.name,
  GIT_COMMITTER_EMAIL: identity.email,
  GIT_AUTHOR_DATE: iso,
  GIT_COMMITTER_DATE: iso,
})

const makeCommit = (tree, parent, message, iso) =>
  gitText(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-F', '-'], {
    input: message,
    env: authorEnv(iso),
  })

let parent = null
let tree = oldTree
let workIdxFile = tmpIndex('work')
let childEnv = { GIT_INDEX_FILE: workIdxFile }
git(['read-tree', oldTree], { env: childEnv })

// Commit 1: base snapshot, root commit.
const commits = []
const first = makeCommit(oldTree, null, plan[0].message, plan[0].date.iso)
commits.push(first)

for (let i = 1; i < plan.length; i += 1) {
  const item = plan[i]
  for (const op of item.ops) {
    if (op.type === 'remove') {
      git(['update-index', '--force-remove', '--', op.path], { env: childEnv })
    } else {
      git(['update-index', '--add', '--cacheinfo', op.entry.mode, op.entry.blob, op.entry.path], { env: childEnv })
    }
  }
  tree = gitText(['write-tree'], { env: childEnv }).trim()
  parent = makeCommit(tree, parent ?? commits[0], item.message, item.date.iso)
  commits.push(parent)
}

const finalCommit = commits[commits.length - 1]
const finalTree = gitText(['rev-parse', `${finalCommit}^{tree}`]).trim()
if (finalTree !== targetTree) {
  console.error(`Tree mismatch after building history.\n expected ${targetTree}\n got      ${finalTree}`)
  console.error('Nothing was moved — local main is untouched.')
  rmSync(scratch, { recursive: true, force: true })
  process.exit(1)
}
if (commits.length !== TOTAL_COMMITS) {
  console.error(`Expected ${TOTAL_COMMITS} commits, built ${commits.length}.`)
  rmSync(scratch, { recursive: true, force: true })
  process.exit(1)
}

// Backup the old tip before moving the branch.
git(['update-ref', BACKUP_REF, oldHead])
// Point main at the new history (compare-and-swap against oldHead).
git(['update-ref', `refs/heads/${headRef}`, finalCommit, oldHead])

// Bring the real index in line with the new HEAD without touching files.
git(['reset', '--mixed', 'HEAD'])

rmSync(scratch, { recursive: true, force: true })

const count = gitText(['rev-list', '--count', 'HEAD'])
const status = git(['status', '--porcelain'], { allowFail: true }) ?? ''
console.log(`Done. ${count} commits on ${headRef}; HEAD is ${finalCommit.slice(0, 7)}.`)
console.log(`Old tip ${oldHead.slice(0, 7)} saved at ${BACKUP_REF}.`)
console.log(`Working tree status: ${status.trim() === '' ? 'clean' : 'DIRTY — inspect with git status'}`)
console.log('')
console.log('Next steps (not run by this script):')
console.log(`  git push origin ${BACKUP_REF.replace('refs/heads/', '')}   # optional backup`)
console.log(`  git push --force-with-lease origin ${headRef}            # publish new history`)
