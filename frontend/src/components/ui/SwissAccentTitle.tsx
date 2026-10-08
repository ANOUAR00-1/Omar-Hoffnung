/* The two-tone band heading: a section title whose final word carries the
   action accent above the bar-led method band ("How we work"). The accent
   lands on the last word of the last line, punctuation stays ink, and
   single-word titles render plain so nothing shouts. */

type SwissAccentTitleProps = {
  /** Title text; `\n` starts a new line. */
  text: string
}

export function SwissAccentTitle({ text }: SwissAccentTitleProps) {
  const lines = text.split('\n')

  return (
    <>
      {lines.map((line, lineIndex) => {
        const isLastLine = lineIndex === lines.length - 1
        const match = isLastLine ? line.match(/^(.*?)(\S+?)([^\p{L}\p{N}]*)$/u) : null
        const lead = match?.[1] ?? ''
        const word = match?.[2] ?? ''
        const trailing = match?.[3] ?? ''

        // A lone word would turn the whole title blue — keep it plain.
        if (!word || !lead.trim()) {
          return (
            <span key={lineIndex}>
              {line}
              {!isLastLine && <br />}
            </span>
          )
        }

        return (
          <span key={lineIndex}>
            {lead}
            <span className="sw-title-accent">{word}</span>
            {trailing}
          </span>
        )
      })}
    </>
  )
}
