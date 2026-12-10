// johnshawler.com/adventures/test/: the game with the development controls, built from the test branch into page.html.
// ?courseid= and ?studentid= are read by the page (src/chapters.js, src/dev-students.html).
import page from './page.html';
// The test backend's users and courses lists, passed on while the sandbox sends a header browsers refuse (see src/dev-students.html).
// Only these exact addresses, only reading, and nothing of the visitor's request is sent along.
const API = 'https://trainer-test.thetamusic.com/ssi/tachikawa/ostest/backend/api/', LISTS = [API + 'users.php', API + 'courses.php'];
const send = (status, type, body, more = {}) => new Response(body, { status, headers: { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex', ...more } });

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/adventures/test') return Response.redirect(url.origin + '/adventures/test/' + url.search, 301);
    if (request.method !== 'GET' && request.method !== 'HEAD') return send(405, 'text/plain', 'Method not allowed', { allow: 'GET, HEAD' });
    if (url.pathname === '/adventures/test/relay') {
      const want = url.searchParams.get('url');
      if (!LISTS.includes(want)) return send(403, 'text/plain', 'Only the test users and courses lists can be read here.');
      const r = await fetch(want, { redirect: 'manual' });
      return r.status === 200 ? send(200, 'application/json', r.body) : send(502, 'text/plain', 'The test backend did not answer.');
    }
    if (url.pathname !== '/adventures/test/' && url.pathname !== '/adventures/test/index.html') return send(404, 'text/plain', 'Not found');
    return send(200, 'text/html', page);
  },
};
