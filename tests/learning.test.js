// Ejecutar con: node --test
const test = require('node:test');
const assert = require('node:assert');
const Learning = require('../js/utils/learning.js');
const WORDS = require('../js/data/words.js');

const day = (n, hour = 10) => new Date(2026, 0, n, hour);
const session = (n, hour = 10) => ({ id: `s${n}-${hour}`, date: day(n, hour).toISOString() });
const word = (id, difficulty, n) => ({ id, difficulty, timesSeen: 1, lastSeen: day(n, 9).toISOString() });
const dataWith = (words, sessions = []) => ({ ...Learning.emptyData('Ana', day(1)), words, sessions });

test('el banco tiene 500 palabras, sin ids repetidos ni campos vacíos', () => {
  assert.equal(WORDS.length, 500);
  assert.equal(new Set(WORDS.map(w => w.id)).size, WORDS.length);
  assert.ok(WORDS.every(w => w.english && w.spanish && w.category && w.example));
  // "Fish" sale dos veces porque tiene dos significados: pescado y pez
  const english = WORDS.map(w => w.english.toLowerCase());
  assert.deepEqual(english.filter((w, i) => english.indexOf(w) !== i), ['fish']);
});

test('difícil vuelve en la siguiente sesión, intermedia en 2, fácil en 14 días', () => {
  const hard = word('a', 'difficult', 1);
  const medium = word('b', 'intermediate', 1);
  const easy = word('c', 'easy', 1);
  assert.ok(Learning.isDue(hard, [session(1)], day(2)));
  assert.ok(!Learning.isDue(medium, [session(1)], day(2)));
  assert.ok(Learning.isDue(medium, [session(1), session(2)], day(3)));
  assert.ok(!Learning.isDue(easy, [session(1), session(2)], day(14)));
  assert.ok(Learning.isDue(easy, [session(1)], day(15, 1)));
});

test('la primera sesión es toda de palabras nuevas', () => {
  const plan = Learning.buildSession(dataWith([]), WORDS, 10, 0);
  assert.equal(plan.words.length, 10);
  assert.equal(plan.newCount, 10);
  assert.ok(plan.words.every(w => w.example && w.category));
});

test('la sesión mezcla repaso y nuevas sin repetir palabras', () => {
  const studied = WORDS.slice(0, 20).map(w => word(w.id, 'difficult', 1));
  const plan = Learning.buildSession(dataWith(studied, [session(1)]), WORDS, 10, 4, day(2));
  assert.deepEqual([plan.newCount, plan.reviewCount], [4, 6]);
  assert.equal(new Set(plan.words.map(w => w.id)).size, 10);
});

test('la sesión tiene exactamente las nuevas elegidas, aunque nada toque repasar', () => {
  const data = dataWith(WORDS.slice(0, 30).map(w => word(w.id, 'easy', 1)), [session(1)]);
  for (const total of [10, 20, 30]) {
    for (let chosen = 0; chosen <= total; chosen++) {
      const plan = Learning.buildSession(data, WORDS, total, chosen, day(2));
      assert.deepEqual([plan.newCount, plan.reviewCount, plan.words.length], [chosen, total - chosen, total]);
      const studied = new Set(data.words.map(w => w.id));
      assert.equal(plan.words.filter(w => !studied.has(w.id)).length, chosen);
    }
  }
});

test('solo se ofrecen cantidades posibles', () => {
  const limits = (n) => Learning.newWordLimits(dataWith(WORDS.slice(0, n).map(w => word(w.id, 'easy', 1))), WORDS, 10);
  assert.deepEqual(limits(0), { min: 10, max: 10 });
  assert.deepEqual(limits(3), { min: 7, max: 10 });
  assert.deepEqual(limits(50), { min: 0, max: 10 });
  assert.deepEqual(limits(WORDS.length - 4), { min: 0, max: 4 });
  assert.deepEqual(limits(WORDS.length), { min: 0, max: 0 });
});

test('con todo el banco estudiado la sesión sigue completa', () => {
  const data = dataWith(WORDS.map(w => word(w.id, 'easy', 1)), [session(1)]);
  assert.equal(Learning.buildSession(data, WORDS, 30, 15, day(2)).words.length, 30);
});

test('la racha cuenta días seguidos y se pierde al saltar uno', () => {
  const data = dataWith([], [session(1), session(2), session(2, 20), session(3)]);
  assert.equal(Learning.stats(data, day(3)).streak, 3);
  assert.equal(Learning.stats(data, day(4)).streak, 3);
  assert.equal(Learning.stats(data, day(5)).streak, 0);
});

test('cada día sin practicar suma una deuda, máximo 5, y cada sesión paga una', () => {
  const debts = (sessions, n) => Learning.stats(dataWith([], sessions), day(n)).debts;
  assert.equal(debts([], 10), 0);
  assert.equal(debts([session(1)], 2), 0);
  assert.equal(debts([session(1)], 4), 2);
  assert.equal(debts([session(1)], 20), 5);
  assert.equal(debts([session(1), session(4)], 4), 1);
  assert.equal(debts([session(1), session(4), session(4, 12)], 4), 0);
});

test('unir dos equipos conserva todo y da igual el orden', () => {
  const a = dataWith([word('x', 'easy', 1), word('y', 'easy', 5)], [session(1)]);
  const b = dataWith([word('x', 'difficult', 3), word('z', 'easy', 2)], [session(3)]);
  const ab = Learning.merge(a, b);
  assert.equal(Learning.fingerprint(ab), Learning.fingerprint(Learning.merge(b, a)));
  assert.equal(Learning.fingerprint(ab), Learning.fingerprint(Learning.merge(ab, b)));
  assert.equal(ab.words.find(w => w.id === 'x').difficulty, 'difficult');
  assert.deepEqual([ab.words.length, ab.sessions.length], [3, 2]);
});

test('borrar el progreso en un equipo también lo borra en los demás', () => {
  const old = dataWith([word('x', 'easy', 1)], [session(1)]);
  const reset = { ...dataWith([word('y', 'easy', 6)]), resetAt: day(5).toISOString() };
  const merged = Learning.merge(old, reset);
  assert.deepEqual(merged.words.map(w => w.id), ['y']);
  assert.equal(merged.sessions.length, 0);
});

test('los datos de versiones anteriores se convierten sin perder palabras ni sesiones', () => {
  const data = Learning.normalize({
    user: { name: 'Ana', createdAt: day(1).toISOString() },
    words: [
      { id: 'food_1', timesSeen: 1, lastSeenSession: day(1).toISOString(), status: 'new' },
      { wordId: 'food_2', difficulty: 'easy' }
    ],
    sessions: [{ id: 's', date: day(1).toISOString(), wordsStudied: 2, duration: 3 }],
    settings: { reminders: [{ id: 'r', name: 'R', time: '08:00', days: [1], enabled: true }] }
  });
  assert.deepEqual(data.words.map(w => [w.id, w.difficulty]), [['food_1', 'intermediate'], ['food_2', 'easy']]);
  assert.equal(data.sessions[0].seconds, 180);
  assert.equal(data.settings.reminders[0].deleted, false);
  assert.equal(Learning.fingerprint(Learning.normalize(data)), Learning.fingerprint(data));
  assert.equal(Learning.normalize({ foo: 1 }), null);
});

test('el progreso de una palabra repetida pasa a la que quedó en el banco', () => {
  const ids = new Set(WORDS.map(w => w.id));
  for (const [oldId, id] of Object.entries(Learning.REPLACED_IDS)) {
    assert.ok(!ids.has(oldId) && ids.has(id));
  }
  const words = [word('technology_1', 'easy', 3), word('work_11', 'difficult', 2), word('emotions_6', 'easy', 1)];
  const saved = Learning.normalize(dataWith(words)).words;
  assert.deepEqual(saved.map(w => [w.id, w.difficulty]), [['work_11', 'easy'], ['health_8', 'easy']]);
  const reversed = Learning.normalize(dataWith([...words].reverse())).words;
  assert.equal(reversed.find(w => w.id === 'work_11').difficulty, 'easy');
});
