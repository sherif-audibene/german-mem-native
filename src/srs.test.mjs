// Run: node src/srs.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { germanOf, listWords, weakWords, parseWords, grade, buildQueue, pickOptions, summarize, bumpDay, currentStreak, markKnown } from "./srs.js";

const raw = JSON.parse(readFileSync(new URL("../assets/words.json", import.meta.url)));
const words = parseWords(raw);
assert.ok(words.length > 4000);
assert.ok(words.every((w) => w.id && w.lemma && w.arabic));
const flug = words.find((w) => w.lemma === "Flugzeug");
assert.deepEqual([flug.article, flug.plural, flug.arabic], ["das", "-e", "طائرة"]);
assert.equal(words.find((w) => w.lemma === "absolut").english, "absolute");
const latin = words.filter((w) => /[a-z]/i.test(w.arabic)).map((w) => w.arabic);
assert.ok(latin.length < 10, latin.join(" | "));

const now = 1e12, DAY = 864e5;
let c = grade(undefined, true, now);
assert.deepEqual(c, { box: 1, lapses: 0, due: now + DAY, last: now });
c = grade(grade(c, true, now), true, now);
assert.equal(c.box, 3);
c = grade(c, false, now);
assert.deepEqual(c, { box: 0, lapses: 1, due: now, last: now });

const cards = { [words[5].id]: { box: 1, lapses: 0, due: now - 1 }, [words[6].id]: { box: 2, lapses: 0, due: now + DAY } };
const q = buildQueue(words, cards, now);
assert.equal(q[0], words[5].id); // due review first
assert.equal(q.length, 11); // + 10 new
assert.ok(!q.includes(words[6].id));
const rq = buildQueue(words, cards, now, { random: true });
assert.equal(rq.length, 11);
assert.ok(rq.includes(words[5].id) && !rq.includes(words[6].id));
assert.notDeepEqual(rq.slice(1), q.slice(1)); // new words not taken from the top of the list

const kindOf = (g) => words.find((w) => w.id === g).kind;
assert.equal(kindOf("das Flugzeug; -e"), "noun");
assert.equal(kindOf("vermeiden"), "verb");
assert.equal(kindOf("stammen"), "verb"); // no English, infinitive fallback
assert.equal(kindOf("intelligent"), "other");
assert.equal(kindOf("Das macht nichts!"), "phrase");
assert.equal(words.find((w) => w.id === 'der wolf; -"e').lemma, "Wolf");
for (const w of words.filter((x) => x.kind !== "noun").slice(0, 300)) {
  // an Arabic word can belong to several German words of different types; it's fine if any of them matches
  const ok = pickOptions(w, words).every((o) => words.some((x) => x.arabic === o.arabic && x.kind === w.kind));
  assert.ok(ok, w.id);
  const rev = pickOptions(w, words, 4, Math.random, germanOf); // reverse mode: German buttons
  assert.equal(new Set(rev.map(germanOf)).size, 4);
  assert.ok(rev.some((o) => o.id === w.id) && rev.every((o) => o.kind === w.kind), "reverse " + w.id);
}
const opts = pickOptions(flug, words);
assert.equal(opts.length, 4);
assert.equal(new Set(opts.map((o) => o.arabic)).size, 4);
assert.ok(opts.some((o) => o.arabic === flug.arabic));

const lc = {
  [words[0].id]: { box: 0, lapses: 1, due: now - 5, last: now - 10 },
  [words[1].id]: { box: 4, lapses: 0, due: now + 9 * DAY, last: now - 2 * DAY },
  [words[2].id]: { box: 1, lapses: 0, due: now + DAY, last: now - 1 },
};
const ids = (which) => listWords(words, lc, which, now).map((x) => x.word.id);
assert.deepEqual(ids("due"), [words[0].id]);
assert.deepEqual(ids("learning"), [words[0].id, words[2].id]);
assert.deepEqual(ids("known"), [words[1].id]);
assert.deepEqual(ids("today"), [words[2].id, words[0].id]); // most recent first
assert.equal(ids("fresh").length, words.length - 3);
assert.deepEqual(ids("weak"), [words[0].id]); // missed and not yet learned
const hardIds = listWords(words, lc, "hard", now, { [words[7].id]: 1, [words[1].id]: 2 }).map((x) => x.word.id);
assert.deepEqual(hardIds, [words[1].id, words[7].id]); // newest mark first, kept even when learned (box 4)
const s = summarize(words, { ...cards, x: markKnown(now) }, now);
assert.equal(s.due, 1);

const weak = weakWords(words, {
  [words[0].id]: { box: 0, lapses: 1, due: now },
  [words[1].id]: { box: 1, lapses: 4, due: now },
  [words[2].id]: { box: 4, lapses: 9, due: now }, // learned since → not weak
  [words[3].id]: { box: 1, lapses: 0, due: now },
});
assert.deepEqual(weak.map((w) => w.id), [words[1].id, words[0].id]);

const d1 = new Date(2026, 0, 1), d2 = new Date(2026, 0, 2), d4 = new Date(2026, 0, 4);
let st = bumpDay(undefined, d1);
st = bumpDay(st, d1);
assert.deepEqual([st.count, st.streak], [2, 1]);
st = bumpDay(st, d2);
assert.deepEqual([st.count, st.streak], [1, 2]);
assert.equal(currentStreak(st, d4), 0);
console.log("srs ok");
