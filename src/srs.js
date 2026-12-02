// Leitner-style spaced repetition. Pure functions, no React.
const DAY = 864e5;
export const INTERVALS = [0, 1, 3, 7, 14, 30, 90]; // days to wait, per box
export const KNOWN_BOX = 3; // survived a 7-day gap → counts as learned
const ARTICLE = /^(der|die|das)\s+/; // case-sensitive: sentences like "Das macht nichts!" are phrases, not nouns

// word type for picking same-type wrong answers. The data has no POS column, so:
// article → noun; several words or punctuation → phrase; English "to …" or a bare German infinitive → verb; else adjective/adverb
export function wordKind(german, english) {
  if (ARTICLE.test(german)) return "noun";
  if (/[.!?,]/.test(german) || german.trim().split(/\s+/).length > 2) return "phrase";
  const e = (english || "").trim().toLowerCase();
  if (/^(\d\.\s*)?to\s/.test(e) || /^sich\s/.test(german)) return "verb";
  if (!e && /^[a-zäöüß]+(en|ern|eln)$/.test(german)) return "verb";
  return "other";
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// Arabic present-tense verbs start with ي (ت-words are often verbal nouns); keep that the same across options so it isn't a tell
const arShape = (ar) => /^ي/.test(ar);

export function parseWords(raw) {
  const seen = new Set();
  const out = [];
  for (const w of raw) {
    if (!w.German || !w.Arabic || seen.has(w.German)) continue; // data has 60 empty rows + dupes
    seen.add(w.German);
    const m = w.German.match(ARTICLE);
    const [main, plural] = m ? w.German.split(";").map((s) => s.trim()) : [w.German];
    out.push({
      id: w.German,
      article: m ? m[1] : null,
      lemma: m ? cap(main.slice(m[0].length)) : main, // some nouns are lowercase in the data ("der wolf")
      plural: plural || null,
      kind: wordKind(w.German, w.English),
      // strip German plural endings that leaked into the Arabic ("حافلة -se", "شرطي -en. -en")
      arabic: w.Arabic.split(/[؛;]/)[0].replace(/(\s*-[a-zäöüß]*\.?)+\s*$/i, "").trim(),
      // drop quiz hints like ('a_') or (not 'getrennt')
      english: (w.English || "").replace(/\s*\([^)]*('|\.\.\.)[^)]*\)?/g, "").trim(),
    });
  }
  return out;
}

export function grade(card, correct, now = Date.now()) {
  const c = card || { box: 0, lapses: 0 };
  const box = correct ? Math.min(c.box + 1, INTERVALS.length - 1) : 0;
  return { box, lapses: c.lapses + (correct ? 0 : 1), due: now + INTERVALS[box] * DAY, last: now };
}

export const markKnown = (now = Date.now()) => ({ box: 5, lapses: 0, due: now + INTERVALS[5] * DAY, last: now });

const shuffle = (a, rand) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ponytail: fixed session size; make these settings if 10/day feels wrong
export function buildQueue(words, cards, now = Date.now(), { random = false, rand = Math.random } = {}, maxDue = 60, newCount = 10) {
  const due = words
    .filter((w) => cards[w.id] && cards[w.id].due <= now)
    .sort((a, b) => cards[a.id].due - cards[b.id].due)
    .slice(0, maxDue);
  const unseen = words.filter((w) => !cards[w.id]);
  if (!random) return [...due, ...unseen.slice(0, newCount)].map((w) => w.id);
  // random: new words drawn from the whole list, then reviews and new words mixed together
  return shuffle([...due, ...shuffle(unseen, rand).slice(0, newCount)], rand).map((w) => w.id);
}

export const germanOf = (w) => (w.article ? `${w.article} ${w.lemma}` : w.lemma);
export const arabicOf = (w) => w.arabic;

// returns 4 words (the answer + 3 wrong ones), unique by what's shown on the button (`label`).
// Wrong answers are the same type, and the same Arabic shape when there are enough; fall back to type only.
export function pickOptions(word, words, n = 4, rand = Math.random, label = arabicOf) {
  const ans = label(word);
  const sameKind = words.filter((w) => w.kind === word.kind && label(w) !== ans);
  const sameShape = sameKind.filter((w) => arShape(label(w)) === arShape(ans)); // no-op for German labels
  const opts = new Map([[ans, word]]);
  for (const pool of [sameShape, sameKind, words]) {
    for (let i = 0; opts.size < n && pool.length && i < 200; i++) {
      const w = pool[Math.floor(rand() * pool.length)];
      if (!opts.has(label(w))) opts.set(label(w), w);
    }
  }
  return shuffle([...opts.values()], rand);
}

// words you've missed and haven't yet held through a 7-day gap, most-missed first
export function weakWords(words, cards, limit = Infinity) {
  return words
    .filter((w) => cards[w.id] && cards[w.id].lapses > 0 && cards[w.id].box < KNOWN_BOX)
    .sort((a, b) => cards[b.id].lapses - cards[a.id].lapses || cards[a.id].due - cards[b.id].due)
    .slice(0, limit);
}

// the words behind each count on the home screen, as [{ word, card }]
export function listWords(words, cards, which, now = Date.now(), hard = {}) {
  // hard: words you marked yourself, newest first; they stay until you unmark them
  if (which === "hard") return words.filter((w) => hard[w.id]).sort((a, b) => hard[b.id] - hard[a.id]).map((word) => ({ word, card: cards[word.id] }));
  if (which === "fresh") return words.filter((w) => !cards[w.id]).map((word) => ({ word }));
  if (which === "weak") return weakWords(words, cards).map((word) => ({ word, card: cards[word.id] }));
  const today = new Date(now).toDateString();
  const keep = {
    due: (c) => c.due <= now,
    learning: (c) => c.box < KNOWN_BOX,
    known: (c) => c.box >= KNOWN_BOX,
    today: (c) => c.last && new Date(c.last).toDateString() === today,
  }[which];
  const byLast = which === "today";
  return words
    .filter((w) => cards[w.id] && keep(cards[w.id]))
    .map((word) => ({ word, card: cards[word.id] }))
    .sort((a, b) => (byLast ? b.card.last - a.card.last : a.card.due - b.card.due));
}

export function summarize(words, cards, now = Date.now()) {
  let due = 0, learning = 0, known = 0;
  for (const w of words) {
    const c = cards[w.id];
    if (!c) continue;
    if (c.due <= now) due++;
    if (c.box >= KNOWN_BOX) known++;
    else learning++;
  }
  return { due, learning, known, fresh: words.length - learning - known, total: words.length };
}

export function bumpDay(stats, now = new Date()) {
  const today = now.toDateString();
  if (stats && stats.day === today) return { ...stats, count: stats.count + 1 };
  const yesterday = new Date(now - DAY).toDateString();
  return { day: today, count: 1, streak: stats && stats.day === yesterday ? stats.streak + 1 : 1 };
}

export function currentStreak(stats, now = new Date()) {
  if (!stats) return 0;
  const alive = stats.day === now.toDateString() || stats.day === new Date(now - DAY).toDateString();
  return alive ? stats.streak : 0;
}
