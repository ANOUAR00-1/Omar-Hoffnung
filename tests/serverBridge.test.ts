import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const getRuntime = vi.hoisted(() => vi.fn())
vi.mock('../backend/server/runtime', () => ({ getRuntime }))

import { serve } from '../backend/server/bridge'
import type { ApiRequest, ApiResponse } from '../backend/server/api'
import type { Runtime } from '../backend/server/runtime'

function runtimeOf(handle: (request: ApiRequest) => Promise<ApiResponse>): Runtime {
  return { handle }
}

function request(body?: string, init: { method?: string; url?: string; headers?: Record<string, string> } = {}) {
  const stream = body === undefined ? Readable.from([]) : Readable.from([Buffer.from(body)])
  const req = stream as unknown as IncomingMessage
  req.method = init.method ?? 'GET'
  req.url = init.url ?? '/api/content'
  req.headers = init.headers ?? {}
  return req
}

function response() {
  const res = {
    statusCode: 0,
    headers: {} as Record<string, string>,
    body: '',
    headersSent: false,
    setHeader(name: string, value: string) { this.headers[name.toLowerCase()] = String(value) },
    end(chunk?: string) { if (chunk !== undefined) this.body += chunk; this.headersSent = true },
  }
  return res as unknown as ServerResponse & { headers: Record<string, string>; body: string }
}

beforeEach(() => {
  getRuntime.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('node bridge', () => {
  it('answers 503 when no content backend is configured', async () => {
    getRuntime.mockReturnValue(null)
    const res = response()
    await serve(request(), res)

    expect(res.statusCode).toBe(503)
    expect(JSON.parse(res.body)).toMatchObject({ error: 'content-api-not-configured' })
  })

  it('answers 500 with JSON when the handler throws instead of hanging', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    getRuntime.mockReturnValue(runtimeOf(async () => { throw new Error('database unreachable') }))
    const res = response()

    await serve(request(), res)

    expect(res.statusCode).toBe(500)
    expect(res.headers['content-type']).toContain('application/json')
    expect(JSON.parse(res.body)).toEqual({ error: 'internal-error' })
    expect(errorSpy).toHaveBeenCalled()
  })

  it('answers 413 for a body over the 2 MB limit without calling the handler', async () => {
    const handle = vi.fn(async (): Promise<ApiResponse> => ({ status: 200, headers: {}, body: {} }))
    getRuntime.mockReturnValue(runtimeOf(handle))
    const res = response()

    await serve(request('x'.repeat(2 * 1024 * 1024 + 1), { method: 'PUT', url: '/api/admin/documents/landing' }), res)

    expect(res.statusCode).toBe(413)
    expect(JSON.parse(res.body)).toEqual({ error: 'payload-too-large' })
    expect(handle).not.toHaveBeenCalled()
  })

  it('answers 400 for a body that is not JSON', async () => {
    const handle = vi.fn(async (): Promise<ApiResponse> => ({ status: 200, headers: {}, body: {} }))
    getRuntime.mockReturnValue(runtimeOf(handle))
    const res = response()

    await serve(request('{not json', { method: 'PUT' }), res)

    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.body)).toEqual({ error: 'invalid-json' })
    expect(handle).not.toHaveBeenCalled()
  })

  it('forwards the parsed body and copies the handler response', async () => {
    const handle = vi.fn(async (): Promise<ApiResponse> => ({
      status: 201,
      headers: { 'content-type': 'application/json; charset=utf-8', 'x-test': 'yes' },
      body: { rev: 4 },
    }))
    getRuntime.mockReturnValue(runtimeOf(handle))
    const res = response()

    await serve(request(JSON.stringify({ email: 'a@b.co' }), {
      method: 'POST',
      url: '/api/auth/login?from=admin',
      headers: { 'Content-Type': 'application/json', Cookie: 'oh_session=abc' },
    }), res)

    expect(handle).toHaveBeenCalledWith({
      method: 'POST',
      path: '/api/auth/login',
      headers: expect.objectContaining({ 'content-type': 'application/json', cookie: 'oh_session=abc' }),
      body: { email: 'a@b.co' },
    })
    expect(res.statusCode).toBe(201)
    expect(res.headers['x-test']).toBe('yes')
    expect(JSON.parse(res.body)).toEqual({ rev: 4 })
  })
})
