// Serves johnshawler.com/band/ from the GitHub Pages build of this repository, so every release pushed to
// GitHub (index.html) shows up here within a minute, with no redeploy. The game is one self-contained page;
// ?ch=<n> and the other options pass through. /band redirects to /band/.
const UPSTREAM = 'https://johnshawler.github.io/band-essentials-realm/';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/band') return Response.redirect(url.origin + '/band/' + url.search, 301);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
    }
    const rest = url.pathname.replace(/^\/band\//, '');
    if (rest !== '' && rest !== 'index.html') return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
    const upstream = await fetch(UPSTREAM, { cf: { cacheTtl: 60, cacheEverything: true } });
    if (!upstream.ok) return new Response('Band Adventures is not available right now.', { status: 502, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
    return new Response(request.method === 'HEAD' ? null : upstream.body, {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=60',
        'x-content-type-options': 'nosniff',
      },
    });
  },
};
