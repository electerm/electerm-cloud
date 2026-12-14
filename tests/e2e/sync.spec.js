/* eslint-env jest */

const { randomBytes } = require('crypto')
const axios = require('axios')
require('dotenv').config()

const token = process.env.TEST_TOKEN

function createRequest (method, data) {
  return axios({
    baseURL: 'http://127.0.0.1:5678/api/sync',
    headers: {
      Authorization: `Bearer ${token}`
    },
    method,
    data,
    proxy: false
  }).then(res => {
    return res.data
  })
}

describe('/api/sync', () => {
  it('put/get', async () => {
    const r = await createRequest('PUT', {
      id: 'xx',
      a: 1,
      b: 'ddfsadsfsdfsdfsdfsdfsdfsdfdsffffffffffffffffffffffffffffssdfsdffsdfsdfsdfsdfsdfsdfsdfsdfsdfsdfsfsdfsdfsdfsdfsdfsdfsdfsdfsfsdfsdfsdfsdfsdfsfsdfsdfsfdsfsdfsdfsdfsfsfsdfdsfsdfsdfsdfsdfsdfsdfsdfdsfsdfsdfsdfdsfsdfsdfsdfsdfsdfdsfdsfsdfsdfsdfsdfsdfsdfdsfsdfdsfdsf',
      c: [1, 2, 3],
      d: {
        e: 1,
        f: '2'
      },
      f: {
        g: 1,
        h: {
          i: JSON.stringify({
            j: 1,
            k: 'ddfsadsfsdfsdfsdfsdfsdfsdfdsffffffffffffffffffffffffffffssdfsdffsdfsdfsdfsdfsdfsdfsdfsdfsdfsdfsfsdfsdfsdfsdfsdfsdfsdfsdfsfsdfsdfsdfsdfsdfsfsdfsdfsfdsfsdfsdfsdfsfsfsdfdsfsdfsdfsdfsdfsdfsdfsdfdsfsdfsdfsdfdsfsdfsdfsdfsdfsdfdsfdsfsdfsdfsdfsdfsdfsdfdsfsdfdsfdsf'
          })
        }
      }
    })
    console.log('r', r)
    expect(r).toEqual('ok')
    const r1 = await createRequest('GET', null)
    console.log(r1)
    expect(r1.a).toEqual(1)
  })

  it('post', async () => {
    const r = await createRequest('POST', null)
    expect(r).toEqual('test ok')
  })

  it('put/get a large client-encrypted payload (the production 500 case)', async () => {
    // With a sync password the client encrypts bookmarks.json with
    // aes-256-gcm, hex-encoded: ~204KB for a large bookmark set. The old
    // hex server-side encoding pushed the stored DynamoDB item to ~412KB,
    // over the 400KB cap, and the upload failed with an opaque 500.
    const bookmarks = 'gcm:' + 'a1b2c3d4'.repeat(25500)
    const profiles = 'gcm:' + 'e5f6a7b8'.repeat(100)
    const r = await createRequest('PUT', {
      description: 'sync electerm data',
      files: {
        'bookmarks.json': { content: bookmarks },
        'bookmarks.order.json': { content: 'empty' },
        'profiles.json': { content: profiles }
      }
    })
    expect(r).toEqual('ok')
    const r1 = await createRequest('GET', null)
    expect(r1.files['bookmarks.json'].content).toEqual(bookmarks)
    expect(r1.files['profiles.json'].content).toEqual(profiles)
  })

  it('round-trips exactly 2 MiB and refuses one more byte before compression', async () => {
    const overhead = Buffer.byteLength(JSON.stringify({ content: '' }))
    const content = 'x'.repeat(2 * 1024 * 1024 - overhead)
    expect(await createRequest('PUT', { content })).toBe('ok')
    expect(await createRequest('GET', null)).toEqual({ content })
    await expect(createRequest('PUT', { content: content + 'x' })).rejects.toMatchObject({
      response: { status: 413, data: expect.stringContaining('max 2048KB') }
    })
  })

  it('keeps the previous encrypted document when the next one exceeds the stored limit', async () => {
    const body = { content: 'gcm:' + randomBytes(256 * 1024).toString('hex') }
    expect(await createRequest('PUT', body)).toBe('ok')
    const larger = { content: 'gcm:' + randomBytes(400 * 1024).toString('hex') }
    await expect(createRequest('PUT', larger)).rejects.toMatchObject({
      response: { status: 413, data: expect.stringContaining('max 400KB stored') }
    })
    expect(await createRequest('GET', null)).toEqual(body)
  })
})
