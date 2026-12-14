import type { VercelRequest, VercelResponse } from '@vercel/node'
import { updateData, getData } from '../src/server/control/data-control'
import { preparePayload } from '../src/server/control/enc'
import { verifyJwt } from '../src/server/control/jwt'
import { getToken } from '../src/server/control/token'
import { UserModel } from '../src/server/models/db'
import {
  MAX_SYNC_ITEM,
  MAX_SYNC_ITEM_KB,
  ITEM_TOO_LARGE_MSG,
  MAX_SYNC_PAYLOAD,
  MAX_SYNC_PAYLOAD_KB,
  SYNC_WARN_RATIO,
  TOO_LARGE_MSG,
  isItemTooLarge,
  isThrottled,
  payloadBytes,
  storedItemBytes
} from '../src/server/control/sync-limits'

function publishLimits (res: VercelResponse): void {
  res.setHeader('X-Sync-Max-KB', String(MAX_SYNC_PAYLOAD_KB))
  res.setHeader('X-Sync-Item-Max-KB', String(MAX_SYNC_ITEM_KB))
}

export default async function syncHandler (req: VercelRequest, res: VercelResponse): Promise<void> {
  const {
    method = ''
  } = req
  const arr = ['GET', 'PUT', 'POST']
  if (process.env.STOP_SERVICE_MSG !== undefined) {
    res.status(503).send(process.env.STOP_SERVICE_MSG)
    return
  }
  if (!arr.includes(method)) {
    res.status(404).send('404 not found')
    return
  }
  const id = await verifyJwt(req, res)
  if (id === null) {
    return
  }
  const token = await getToken(id)
  const user = await UserModel.get({ id: token.userId })
  if (user !== undefined && user !== null && user.status === 'disabled') {
    res.status(403).send('user disabled')
    return
  }
  const { dataId } = token
  publishLimits(res)
  if (method === 'POST') {
    res.send('test ok')
    return
  }
  if (method === 'PUT') {
    const payload = JSON.stringify(req.body)
    const bytes = payloadBytes(payload)
    if (bytes > MAX_SYNC_PAYLOAD) {
      res.status(413).send(TOO_LARGE_MSG)
      return
    }
    const prepared = await preparePayload(payload)
    const itemBytes = storedItemBytes(prepared)
    const itemKB = Math.ceil(itemBytes / 1024)
    res.setHeader('X-Sync-Item-KB', String(itemKB))
    if (itemBytes > MAX_SYNC_ITEM) {
      res.status(413).send(ITEM_TOO_LARGE_MSG)
      return
    }
    if (itemBytes > MAX_SYNC_ITEM * SYNC_WARN_RATIO) {
      res.setHeader('X-Sync-Warn', 'item-near-limit')
    } else if (bytes > MAX_SYNC_PAYLOAD * SYNC_WARN_RATIO) {
      res.setHeader('X-Sync-Warn', 'payload-near-limit')
    }
    try {
      const data = await updateData(dataId, prepared)
      res.send(data)
    } catch (e) {
      if (isItemTooLarge(e)) {
        res.status(413).send(ITEM_TOO_LARGE_MSG)
        return
      }
      if (isThrottled(e)) {
        res.status(429).send(
          `sync server busy, item ${itemKB}KB of ${MAX_SYNC_ITEM_KB}KB max, retry later`
        )
        return
      }
      throw e
    }
  } else {
    const data = await getData(dataId)
    res.send(data.data)
  }
}
