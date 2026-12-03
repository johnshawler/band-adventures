// Serves johnshawler.com/band/ from the GitHub Pages build of this repository, so a release pushed to GitHub shows
// up at both addresses together, with no redeploy. Nothing is cached here: browsers ask each time, and get a short
// "not modified" answer when they already have the current release. The game is one self-contained page; ?ch=<n> and
// the other options are read by the page itself. /band redirects to /band/.
// /band/test/ is the test page (test/index.html), kept out of search engines.
const UPSTREAM = 'https://johnshawler.github.io/band-essentials-realm/';
const PAGES = { '/band/': '', '/band/index.html': '', '/band/test/': 'test/', '/band/test/index.html': 'test/' };
// The test backend's users list, passed on for the test page while the sandbox sends a header browsers refuse (see
// src/dev-students.html). Only this exact address, only reading, and nothing of the visitor's request is sent along.
const USERS = 'https://trainer-test.thetamusic.com/ssi/tachikawa/ostest/backend/api/users.php';
const plain = (status, text, more = {}) => new Response(text, { status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', ...more } });

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/band' || url.pathname === '/band/test') return Response.redirect(url.origin + url.pathname + '/' + url.search, 301);
    if (request.method !== 'GET' && request.method !== 'HEAD') return plain(405, 'Method not allowed', { allow: 'GET, HEAD' });
    if (url.pathname === '/band/test/relay') {
      if (url.searchParams.get('url') !== USERS) return plain(403, 'Only the test users list can be read here.');
      const users = await fetch(USERS, { redirect: 'manual' });
      return users.status === 200 ? new Response(users.body, { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } }) : plain(502, 'The test backend did not answer.');
    }
    if (!Object.hasOwn(PAGES, url.pathname)) return plain(404, 'Not found');
    const ask = new Headers(), since = request.headers.get('if-modified-since');
    if (since) ask.set('if-modified-since', since);
    const upstream = await fetch(UPSTREAM + PAGES[url.pathname], { headers: ask });
    if (upstream.status !== 200 && upstream.status !== 304) return plain(502, 'Band Adventures is not available right now.');
    const headers = new Headers({ 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' });
    if (PAGES[url.pathname]) headers.set('x-robots-tag', 'noindex');
    const made = upstream.headers.get('last-modified'); if (made) headers.set('last-modified', made);
    return new Response(upstream.status === 304 || request.method === 'HEAD' ? null : upstream.body, { status: upstream.status, headers });
  },
};
