// Keep API requests on the frontend origin for Sweety's SameSite=Strict session.
const backend = process.env.BACKEND_URL?.trim()
if (!backend || !URL.canParse(backend)) {
  throw new Error('Set BACKEND_URL to the public HTTPS URL of the Render web service.')
}

const url = new URL(backend)
if (url.protocol !== 'https:' || url.href !== url.origin + '/') {
  throw new Error('BACKEND_URL must be an HTTPS origin such as https://your-service.onrender.com')
}

export const config = {
  rewrites: [{ source: '/api/:path*', destination: `${url.origin}/api/:path*` }],
}
