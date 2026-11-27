import { generateStoryBookWithHostedLadder } from './storyAuthorBroker.mjs'

async function readJsonBody(req) {
  const chunks = []
  let bytes = 0
  for await (const chunk of req) {
    bytes += chunk.length
    if (bytes > 65536) throw new Error('Review request is too large.')
    chunks.push(chunk)
  }
  const text = Buffer.concat(chunks).toString('utf8')
  return text ? JSON.parse(text) : {}
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(payload))
}

export function storyAuthorVitePlugin() {
  return {
    name: 'story-author-api',
    configureServer(server) {
      server.middlewares.use('/api/story-author/book', async (req, res) => {
        if (req.method !== 'POST') {
          sendJson(res, 405, { ok: false, error: 'Method not allowed.' })
          return
        }
        try {
          const remoteAddress = req.socket?.remoteAddress
          if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remoteAddress)) {
            sendJson(res, 403, { ok: false, error: 'This optional review broker accepts loopback requests only.' })
            return
          }
          const body = await readJsonBody(req)
          if (body.blueprint?.student_name !== 'Reader') {
            sendJson(res, 400, { ok: false, error: 'Only the fictional Reader blueprint is accepted by the review broker.' })
            return
          }
          const result = await generateStoryBookWithHostedLadder({
            blueprint: body.blueprint,
          })
          sendJson(res, 200, result)
        } catch (error) {
          sendJson(res, 503, {
            ok: false,
            error: error.message || 'Story author unavailable.',
            diagnostics: error.diagnostics || [],
          })
        }
      })
    },
  }
}
