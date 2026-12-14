/* eslint-env jest */

import { randomBytes } from 'crypto'
import { gunzipSync } from 'zlib'
import { MAX_SYNC_PAYLOAD } from '../../src/server/control/sync-limits'
import sync from '../../api/sync'
import { updateData, getData } from '../../src/server/control/data-control'
import { verifyJwt } from '../../src/server/control/jwt'
import { getToken } from '../../src/server/control/token'
import { UserModel } from '../../src/server/models/db'

jest.mock('../../src/server/control/data-control', () => ({
  updateData: jest.fn(),
  getData: jest.fn()
}))

jest.mock('../../src/server/control/jwt', () => ({
  verifyJwt: jest.fn()
}))

jest.mock('../../src/server/control/token', () => ({
  getToken: jest.fn()
}))

jest.mock('../../src/server/models/db', () => ({
  UserModel: {
    get: jest.fn()
  }
}))

const mockUpdate = updateData as unknown as jest.Mock
const mockGet = getData as unknown as jest.Mock
const mockVerify = verifyJwt as unknown as jest.Mock
const mockGetToken = getToken as unknown as jest.Mock
const mockUserGet = UserModel.get as unknown as jest.Mock

function mockRes () {
  const res: any = {
    statusCode: 0,
    body: undefined,
    headers: {} as Record<string, any>,
    status (code: number) {
      res.statusCode = code
      return res
    },
    send (data: any) {
      res.body = data
      return res
    },
    setHeader (key: string, val: any) {
      res.headers[key] = val
      return res
    }
  }
  return res
}

function mockReq (over: any = {}) {
  return Object.assign({
    method: 'GET',
    headers: { authorization: 'Bearer user-jwt' },
    query: {},
    body: {}
  }, over)
}

// Shape the electerm client actually uploads: a gist-like object whose file
// contents are opaque strings. With a sync password set, bookmarks/profiles
// contents are 'gcm:<iv>:<salt>:<authtag>:<ciphertext>' hex blobs produced
// client-side — the server must store and return them untouched.
function encryptedSyncPayload () {
  return {
    description: 'sync electerm data',
    files: {
      'bookmarks.json': { content: 'gcm:' + 'ab'.repeat(64) },
      'bookmarks.order.json': { content: 'empty' },
      'profiles.json': { content: 'gcm:' + 'cd'.repeat(64) },
      'quickCommands.json': { content: '[{"id":"qm1"}]' },
      'electerm-status.json': {
        content: JSON.stringify({
          lastSyncTime: 1750000000000,
          electermVersion: '5.6.1',
          deviceName: 'test-mac'
        })
      }
    }
  }
}

beforeEach(() => {
  jest.clearAllMocks()
  mockVerify.mockResolvedValue('uid-1')
  mockGetToken.mockResolvedValue({ userId: 'user-1', dataId: 'data-1' })
  mockUserGet.mockResolvedValue({ id: 'user-1', status: 'active' })
})

describe('api/sync PUT', () => {
  it('stores the payload opaquely, encrypted contents included', async () => {
    mockUpdate.mockResolvedValue('ok')
    const body = encryptedSyncPayload()
    const res = mockRes()
    await sync(mockReq({ method: 'PUT', body }) as any, res)
    expect(res.statusCode).toBe(0)
    expect(res.body).toBe('ok')
    const [id, prepared] = mockUpdate.mock.calls[0]
    expect(id).toBe('data-1')
    expect(prepared.marker).toBe('g3:')
    expect(gunzipSync(prepared.body).toString()).toBe(JSON.stringify(body))
  })

  it('rejects a document under the upload limit when its stored item would be too large', async () => {
    const big = 'gcm:' + randomBytes(400 * 1024).toString('hex')
    const res = mockRes()
    await sync(mockReq({
      method: 'PUT',
      body: { files: { 'bookmarks.json': { content: big } } }
    }) as any, res)
    expect(res.statusCode).toBe(413)
    expect(res.body).toContain('max 400KB stored')
    expect(Number(res.headers['X-Sync-Item-KB'])).toBeGreaterThan(400)
    // must not even attempt the write
    expect(mockUpdate).not.toHaveBeenCalled()
  })

  it('accepts a compressible payload over the old 280KB limit', async () => {
    mockUpdate.mockResolvedValue('ok')
    const near = 'x'.repeat(768 * 1024)
    const res = mockRes()
    await sync(mockReq({
      method: 'PUT',
      body: { files: { 'bookmarks.json': { content: near } } }
    }) as any, res)
    expect(res.statusCode).toBe(0)
    expect(mockUpdate).toHaveBeenCalled()
  })

  it('accepts the payload that used to fail with an opaque 500', async () => {
    // production report: client-side gcm password turned bookmarks.json into
    // ~206KB of hex; with hex server-side encoding the stored item hit ~412KB
    // and DynamoDB rejected it as a plain 500. Must go through now.
    mockUpdate.mockResolvedValue('ok')
    const content = 'gcm:' + 'a1b2c3d4'.repeat(25500)
    const res = mockRes()
    await sync(mockReq({
      method: 'PUT',
      body: {
        description: 'sync electerm data',
        files: {
          'bookmarks.json': { content },
          'profiles.json': { content: 'gcm:' + 'e5f6a7b8'.repeat(100) }
        }
      }
    }) as any, res)
    expect(res.statusCode).toBe(0)
    expect(res.body).toBe('ok')
    expect(mockUpdate).toHaveBeenCalled()
  })

  it('413 instead of 500 when DynamoDB rejects the item as too large', async () => {
    // real DynamoDB wording, verified against DynamoDB Local
    const tooLarge: any = new Error('Item size to update has exceeded the maximum allowed size')
    tooLarge.name = 'ValidationException'
    mockUpdate.mockRejectedValue(tooLarge)
    const res = mockRes()
    await sync(mockReq({
      method: 'PUT',
      body: { files: { 'bookmarks.json': { content: 'x' } } }
    }) as any, res)
    expect(res.statusCode).toBe(413)
    expect(res.body).toContain('max 400KB stored')
  })

  it('other write errors still propagate', async () => {
    mockUpdate.mockRejectedValue(new Error('network blip'))
    await expect(
      sync(mockReq({
        method: 'PUT',
        body: { files: { 'bookmarks.json': { content: 'x' } } }
      }) as any, mockRes())
    ).rejects.toThrow('network blip')
  })
})

// A body whose JSON.stringify is exactly `bytes` long, so the cap boundary can
// be tested without off-by-one guesswork. All ASCII, so bytes === characters.
function bodyOfBytes (bytes: number) {
  const prefix = '{"files":{"bookmarks.json":{"content":"'
  const suffix = '"}}}'
  return JSON.parse(
    prefix + 'x'.repeat(bytes - prefix.length - suffix.length) + suffix
  )
}

describe('api/sync PUT size accounting', () => {
  it('accepts a body exactly at the cap, and refuses one byte over', async () => {
    mockUpdate.mockResolvedValue('ok')
    const atCap = mockRes()
    await sync(mockReq({ method: 'PUT', body: bodyOfBytes(MAX_SYNC_PAYLOAD) }) as any, atCap)
    expect(atCap.statusCode).toBe(0)
    expect(mockUpdate).toHaveBeenCalledTimes(1)

    const over = mockRes()
    await sync(mockReq({ method: 'PUT', body: bodyOfBytes(MAX_SYNC_PAYLOAD + 1) }) as any, over)
    expect(over.statusCode).toBe(413)
    expect(over.headers['X-Sync-Item-KB']).toBeUndefined()
    // still only the one successful write
    expect(mockUpdate).toHaveBeenCalledTimes(1)
  })

  it('names the max in the refusal', async () => {
    const res = mockRes()
    await sync(mockReq({ method: 'PUT', body: bodyOfBytes(MAX_SYNC_PAYLOAD + 1) }) as any, res)
    expect(res.statusCode).toBe(413)
    expect(res.body).toBe('sync data too large, max 2048KB')
  })

  it('publishes the limit on every response', async () => {
    mockUpdate.mockResolvedValue('ok')
    const put = mockRes()
    await sync(mockReq({ method: 'PUT', body: encryptedSyncPayload() }) as any, put)
    expect(put.headers['X-Sync-Max-KB']).toBe('2048')
    expect(put.headers['X-Sync-Item-Max-KB']).toBe('400')

    mockGet.mockResolvedValue({ id: 'data-1', data: '{}', userId: 'user-1' })
    const get = mockRes()
    await sync(mockReq({ method: 'GET' }) as any, get)
    expect(get.headers['X-Sync-Max-KB']).toBe('2048')
    expect(get.headers['X-Sync-Item-Max-KB']).toBe('400')
  })

  it('reports the stored item size, which gzip keeps far below the payload', async () => {
    mockUpdate.mockResolvedValue('ok')
    const body = {
      description: 'sync electerm data',
      files: {
        'bookmarks.json': {
          content: JSON.stringify(
            Array.from({ length: 400 }, (_, i) => ({
              id: `bm${i}`,
              title: `server-${i}`,
              host: `10.0.${i % 250}.${(i * 7) % 250}`,
              username: 'deploy',
              authType: 'password',
              password: `pw-${i.toString(36)}`,
              port: 22,
              type: 'ssh'
            }))
          )
        }
      }
    }
    const res = mockRes()
    await sync(mockReq({ method: 'PUT', body }) as any, res)
    expect(res.statusCode).toBe(0)
    const itemKB = Number(res.headers['X-Sync-Item-KB'])
    const payloadKB = Math.ceil(Buffer.byteLength(JSON.stringify(body), 'utf8') / 1024)
    expect(itemKB).toBeGreaterThan(0)
    // ~67KB of bookmarks becomes a single-digit-KB row, i.e. a single-digit
    // WCU write. This is the whole point of compressing before storing.
    expect(itemKB).toBeLessThan(payloadKB / 5)
    expect(itemKB).toBeLessThan(20)
    // comfortably under the cap, so no warning
    expect(res.headers['X-Sync-Warn']).toBeUndefined()
  })

  it('flags a payload close to the cap', async () => {
    mockUpdate.mockResolvedValue('ok')
    const res = mockRes()
    await sync(mockReq({
      method: 'PUT',
      body: bodyOfBytes(Math.floor(MAX_SYNC_PAYLOAD * 0.8) + 1)
    }) as any, res)
    expect(res.statusCode).toBe(0)
    expect(res.headers['X-Sync-Warn']).toBe('payload-near-limit')
  })

  it('warns about an almost full item even far below the upload limit', async () => {
    mockUpdate.mockResolvedValue('ok')
    const body = { content: 'gcm:' + randomBytes(256 * 1024).toString('hex') }
    const res = mockRes()
    await sync(mockReq({ method: 'PUT', body }) as any, res)
    expect(res.body).toBe('ok')
    expect(res.headers['X-Sync-Warn']).toBe('item-near-limit')
    expect(Number(res.headers['X-Sync-Item-KB'])).toBeLessThanOrEqual(400)
  })

  it('429 with an actionable message when the table is throttled', async () => {
    // The exact shape from the production Vercel log. Before this mapping it
    // fell through to `throw e` and reached the client as an opaque 500.
    const throttle: any = new Error(
      'The level of configured provisioned throughput for the table was exceeded.'
    )
    throttle.name = 'ProvisionedThroughputExceededException'
    throttle.__type = 'com.amazonaws.dynamodb.v20120810#ProvisionedThroughputExceededException'
    throttle.ThrottlingReasons = [{
      reason: 'TableWriteProvisionedThroughputExceeded',
      resource: 'arn:aws:dynamodb:us-east-1:489011764402:table/ElectermCloudProdData'
    }]
    mockUpdate.mockRejectedValue(throttle)
    const res = mockRes()
    await sync(mockReq({
      method: 'PUT',
      body: { files: { 'bookmarks.json': { content: 'x'.repeat(1024) } } }
    }) as any, res)
    expect(res.statusCode).toBe(429)
    expect(res.body).toContain('retry later')
    // both numbers, so the message is actionable
    expect(res.body).toMatch(/item \d+KB of 400KB max/)
  })
})

describe('api/sync GET', () => {
  it('returns the stored data as-is', async () => {
    const stored = JSON.stringify(encryptedSyncPayload())
    mockGet.mockResolvedValue({ id: 'data-1', data: stored, userId: 'user-1' })
    const res = mockRes()
    await sync(mockReq({ method: 'GET' }) as any, res)
    expect(res.statusCode).toBe(0)
    expect(res.body).toBe(stored)
    expect(mockGet).toHaveBeenCalledWith('data-1')
  })
})

describe('api/sync guards', () => {
  it('POST is the token test endpoint', async () => {
    const res = mockRes()
    await sync(mockReq({ method: 'POST' }) as any, res)
    expect(res.body).toBe('test ok')
  })

  it('404 on unsupported method, before any auth work', async () => {
    const res = mockRes()
    await sync(mockReq({ method: 'DELETE' }) as any, res)
    expect(res.statusCode).toBe(404)
    expect(mockVerify).not.toHaveBeenCalled()
  })

  it('early-returns when jwt verification fails', async () => {
    mockVerify.mockImplementation(async (req: any, res: any) => {
      void req
      res.status(401).send('JWT verification failed')
      return null
    })
    const res = mockRes()
    await sync(mockReq({ method: 'GET' }) as any, res)
    expect(res.statusCode).toBe(401)
    expect(mockGet).not.toHaveBeenCalled()
  })

  it('403 when the user is disabled', async () => {
    mockUserGet.mockResolvedValue({ id: 'user-1', status: 'disabled' })
    const res = mockRes()
    await sync(mockReq({ method: 'GET' }) as any, res)
    expect(res.statusCode).toBe(403)
    expect(res.body).toBe('user disabled')
  })

  it('503 when the service is stopped', async () => {
    process.env.STOP_SERVICE_MSG = 'maintenance'
    try {
      const res = mockRes()
      await sync(mockReq({ method: 'GET' }) as any, res)
      expect(res.statusCode).toBe(503)
      expect(res.body).toBe('maintenance')
    } finally {
      delete process.env.STOP_SERVICE_MSG
    }
  })
})
