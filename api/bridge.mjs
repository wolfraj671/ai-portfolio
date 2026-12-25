// Keep the deployed Worker and its D1 state shared between both sites.
const worker = 'https://ali-hassan-ai.wolfdutch671.chatgpt.site'
const reads = new Set(['health', 'stats', ...['snapshot', 'market', 'power', 'price', 'today', 'generation', 'Berlin', 'Hamburg', 'Cologne', 'Munich', 'Frankfurt'].map(city => 'energy/' + city)])
const writes = new Set(['answer', 'feedback', 'flow'])
const headers = { 'Cache-Control': 'private, no-store', 'Content-Type': 'application/json' }
const fail = (status, error) => Response.json({ error }, { status, headers })

async function handle(request) {
  const url = new URL(request.url)
  const path = url.pathname.slice(5)
  const route = path === 'bridge' ? url.searchParams.get('route') : path
  const post = request.method === 'POST'
  if (!(post ? writes : reads).has(route)) return fail(404, 'Unknown endpoint')
  const init = { method: request.method, headers: {}, redirect: 'error', signal: AbortSignal.timeout(12000) }
  if (post) {
    const origin = request.headers.get('origin')
    if (origin && origin !== url.origin) return fail(403, 'Same origin required')
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return fail(415, 'Expected JSON')
    if (Number(request.headers.get('content-length')) > 4096) return fail(413, 'Body too large')
    init.body = await request.arrayBuffer()
    if (init.body.byteLength > 4096) return fail(413, 'Body too large')
    init.headers['Content-Type'] = 'application/json'
    if (route === 'flow') init.headers['X-Flow-Key'] = request.headers.get('x-flow-key') || ''
  }
  try {
    const result = await fetch(worker + '/api/' + route, init)
    if (!result.headers.get('content-type')?.includes('application/json')) return fail(502, 'Unexpected service response')
    return new Response(result.body, { status: result.status, headers })
  } catch {
    return fail(503, 'Service temporarily unavailable')
  }
}

export { handle as GET, handle as POST }
