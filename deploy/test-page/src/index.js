// johnshawler.com/band/test/: the game with the development controls, built from the test branch into page.html.
// ?game=orchestra and ?game=theory serve Orchestra Adventures' and Music Theory Adventures' own test pages here instead,
// asked fresh of their own test Workers (service bindings in wrangler.jsonc). Every one of the three gets a Game menu in its test
// controls, to switch between them; each reads the backend's guide as it loads, the single source of truth for all three.
import page from './page.html';
const OTHER = { orchestra: ['ORCHESTRA', 'https://johnshawler.com/orchestra/test/'], theory: ['THEORY', 'https://johnshawler.com/theory/test/'] };
const MENU = `<script>(() => {
  const GAMES = [['band', 'Band Adventures'], ['orchestra', 'Orchestra Adventures'], ['theory', 'Music Theory Adventures']];
  const here = new URLSearchParams(location.search).get('game') || 'band';
  const add = () => {
    const bar = document.querySelector('.bar.dev'); if (!bar) { setTimeout(add, 50); return; }
    const label = document.createElement('label'), sel = document.createElement('select');
    sel.id = 'game'; label.htmlFor = 'game'; label.append('Game ', sel);
    GAMES.forEach(([k, n]) => sel.add(new Option(n, k))); sel.value = here; bar.prepend(label);
    // another game opens on its own map, with its own test students
    sel.addEventListener('change', () => { const u = new URL(location.pathname, location.origin); if (sel.value !== 'band') u.searchParams.set('game', sel.value); location.href = u.toString(); });
  };
  add();
})();</script>`;
const withMenu = (res) => new HTMLRewriter().on('body', { element(e) { e.append(MENU, { html: true }); } }).transform(res);
// The test backend's users list, passed on while the sandbox sends a header browsers refuse (see src/dev-students.html).
// Only this exact address, only reading, and nothing of the visitor's request is sent along.
const USERS = 'https://trainer-test.thetamusic.com/ssi/tachikawa/ostest/backend/api/users.php';
const send = (status, type, body, more = {}) => new Response(body, { status, headers: { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex', ...more } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/band/test') return Response.redirect(url.origin + '/band/test/' + url.search, 301);
    if (request.method !== 'GET' && request.method !== 'HEAD') return send(405, 'text/plain', 'Method not allowed', { allow: 'GET, HEAD' });
    if (url.pathname === '/band/test/relay') {
      if (url.searchParams.get('url') !== USERS) return send(403, 'text/plain', 'Only the test users list can be read here.');
      const users = await fetch(USERS, { redirect: 'manual' });
      return users.status === 200 ? send(200, 'application/json', users.body) : send(502, 'text/plain', 'The test backend did not answer.');
    }
    if (url.pathname !== '/band/test/' && url.pathname !== '/band/test/index.html') return send(404, 'text/plain', 'Not found');
    const other = OTHER[url.searchParams.get('game')];
    if (other) {
      const r = await env[other[0]].fetch(new Request(other[1]));   // through the binding in wrangler.jsonc
      if (r.status !== 200) return send(502, 'text/plain', 'That game\'s test page did not answer.');
      return withMenu(send(200, 'text/html', r.body));
    }
    return withMenu(send(200, 'text/html', page));
  },
};
