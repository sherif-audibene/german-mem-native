// Run: node src/srs.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseWords, grade, buildQueue, pickOptions, summarize, bumpDay, currentStreak, markKnown } from "./srs.js";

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
assert.deepEqual(c, { box: 1, lapses: 0, due: now + DAY });
c = grade(grade(c, true, now), true, now);
assert.equal(c.box, 3);
c = grade(c, false, now);
assert.deepEqual(c, { box: 0, lapses: 1, due: now });

const cards = { [words[5].id]: { box: 1, lapses: 0, due: now - 1 }, [words[6].id]: { box: 2, lapses: 0, due: now + DAY } };
const q = buildQueue(words, cards, now);
assert.equal(q[0], words[5].id); // due review first
assert.equal(q.length, 11); // + 10 new
assert.ok(!q.includes(words[6].id));

const opts = pickOptions(flug, words);
assert.equal(opts.length, 4);
assert.equal(new Set(opts).size, 4);
assert.ok(opts.includes(flug.arabic));

const s = summarize(words, { ...cards, x: markKnown(now) }, now);
assert.equal(s.due, 1);

const d1 = new Date(2026, 0, 1), d2 = new Date(2026, 0, 2), d4 = new Date(2026, 0, 4);
let st = bumpDay(undefined, d1);
st = bumpDay(st, d1);
assert.deepEqual([st.count, st.streak], [2, 1]);
st = bumpDay(st, d2);
assert.deepEqual([st.count, st.streak], [1, 2]);
assert.equal(currentStreak(st, d4), 0);
console.log("srs ok");
