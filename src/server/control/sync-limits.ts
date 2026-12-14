import type { PreparedPayload } from './enc'

// /api/get-data wraps the document in { text: ... }, which can double its
// size through JSON escaping. Keep both responses below Vercel's 4.5 MB.
export const MAX_SYNC_PAYLOAD = 2 * 1024 * 1024
export const MAX_SYNC_PAYLOAD_KB = MAX_SYNC_PAYLOAD / 1024

// One document per DynamoDB item, including the encryption and row metadata.
export const MAX_SYNC_ITEM_KB = 400
export const MAX_SYNC_ITEM = MAX_SYNC_ITEM_KB * 1024

// Warn once a payload is this close to the cap, so the client can say
// something useful before the upload is refused outright.
export const SYNC_WARN_RATIO = 0.8

export const TOO_LARGE_MSG =
  `sync data too large, max ${MAX_SYNC_PAYLOAD_KB}KB`

export const ITEM_TOO_LARGE_MSG =
  `sync data too large after compression and encryption, max ${MAX_SYNC_ITEM_KB}KB stored. Sync fewer data types.`

/**
 * Byte length of the JSON body the client actually sends. Not `String.length`:
 * bookmark titles, hostnames and passwords are routinely non-ASCII, and the
 * wire is UTF-8.
 */
export function payloadBytes (payload: string): number {
  return Buffer.byteLength(payload, 'utf8')
}

// Reserve 216 bytes for the Data row. The standard id and userId (21 bytes
// each), hex IV and salt, and attribute names take 116 bytes. The remaining
// 100 cover Dynamoose timestamps and leave some headroom.
const ROW_OVERHEAD = 216

export function storedItemBytes ({ body, marker }: PreparedPayload): number {
  // GCM preserves the byte count and adds a separately base64-encoded tag.
  return ROW_OVERHEAD + marker.length + Math.ceil(body.length / 3) * 4 + 24
}

/**
 * DynamoDB rejects oversized items with a ValidationException whose message
 * mentions the item size. Matched on message text only — the error class
 * differs between the raw SDK and dynamoose's wrappers.
 */
export function isItemTooLarge (e: unknown): boolean {
  const msg = String((e as { message?: unknown })?.message ?? '')
  return /item size|maximum allowable|too large/i.test(msg)
}

/**
 * The table is provisioned (not on-demand), so a write larger than the
 * provisioned capacity — or one that arrives before the burst bucket has
 * refilled — comes back as ProvisionedThroughputExceededException. On its own
 * that surfaces as an opaque platform 500, which is what made this look like a
 * random sync failure. Recognise it so the caller can answer with something a
 * user can act on.
 */
export function isThrottled (e: unknown): boolean {
  const err = e as {
    name?: unknown
    __type?: unknown
    ThrottlingReasons?: unknown
    message?: unknown
  }
  const name = String(err?.name ?? '')
  const type = String(err?.__type ?? '')
  if (name === 'ProvisionedThroughputExceededException') {
    return true
  }
  if (type.includes('ProvisionedThroughputExceeded')) {
    return true
  }
  if (Array.isArray(err?.ThrottlingReasons) && err.ThrottlingReasons.length > 0) {
    return true
  }
  return /provisioned throughput|throughput exceeds|throttl/i.test(
    String(err?.message ?? '')
  )
}
