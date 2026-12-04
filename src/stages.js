// ================================================================ stages: one per island, each with a permanent ID
// An ID is chapter, game and round, for example ch3-write-notes-2. It does not depend on how many stages a climb has or on
// where a stage sits in it, so a backend can store it. Never change a game's key (GAMES in realm-game.js) or a chapter's n.
//   window.STAGES   every stage of this climb, in order: { id, chapter, game, round, number, count }   ('stages' event)
//   window.STAGE    the stage being played, or null before the climb starts                           ('stagechange' event)
// How many stages a climb has, and where it starts, can come from a backend: window.BACKEND.getPlan({ chapter }) may return
// (or promise) { stages: 12, start: 'ch3-write-notes-2' }, either part optional. ?stages= and ?stage= in the address win over
// it, for testing. With neither, or if the backend fails or takes over 4 seconds, a climb is three rounds of every game.
const STAGES_MAX = 24;
async function stagePlan(games) {
  let plan = null; const B = window.BACKEND;
  if (params.has('ch') && B && B.getPlan) try { plan = await Promise.race([B.getPlan({ chapter: CH.n }), new Promise((r) => setTimeout(r, 4000))]); } catch (err) { console.error('Stage plan:', err); }
  // every game appears at least once, so a climb has at least as many stages as there are games
  const count = (v) => (v != null && v !== '' && Number.isInteger(+v) ? Math.min(STAGES_MAX, Math.max(games, +v)) : null);
  return { count: count(params.get('stages')) ?? count(plan && plan.stages) ?? 3 * games, start: params.get('stage') || (plan && plan.start) || null };
}
