import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import { pickOptions, germanOf, arabicOf } from "./srs";
import { C, DIN, signFrame, signInner, sz } from "./theme";

export default function Session({ initialQueue, words, byId, onGrade, onKnown, onExit, hard, onToggleHard, reverse }) {
  // reverse: show the Arabic, pick the German
  const label = reverse ? germanOf : arabicOf;
  const [queue, setQueue] = useState(initialQueue);
  const [picked, setPicked] = useState(null);
  const [done, setDone] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [turn, setTurn] = useState(0); // bumps on every card shown, so options re-roll
  const missed = useRef(new Set());
  const timer = useRef(null);

  const word = queue.length ? byId[queue[0]] : null;
  // re-roll options each time a card is shown, including when a missed word comes back
  const options = useMemo(() => (word ? pickOptions(word, words, 4, Math.random, label) : []), [turn]);
  const ans = word ? label(word) : null;
  const total = initialQueue.length;

  const next = () => {
    clearTimeout(timer.current);
    const [head, ...rest] = queue;
    if (picked !== ans) rest.splice(Math.min(3, rest.length), 0, head); // missed → retry soon
    else setDone((d) => d + 1);
    setQueue(rest);
    setPicked(null);
    setTurn((n) => n + 1);
  };

  const answer = (opt) => {
    if (picked || !word) return;
    const correct = opt === ans;
    setPicked(opt);
    if (!missed.current.has(word.id) && correct) setFirstTry((n) => n + 1);
    if (!correct) missed.current.add(word.id);
    onGrade(word.id, correct);
  };

  const skipKnown = () => {
    onKnown(word.id);
    setDone((d) => d + 1);
    setFirstTry((n) => n + 1);
    setQueue(queue.slice(1));
    setTurn((n) => n + 1);
  };

  // correct answers advance on their own; wrong ones wait so you can read the right answer
  useEffect(() => {
    if (picked && word && picked === ans) timer.current = setTimeout(next, 900);
    return () => clearTimeout(timer.current);
  }, [picked]);

  // keyboard on web: 1–4 to answer, Enter/Space for next
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const onKey = (e) => {
      const n = Number(e.key);
      if (e.key === "h" && word) onToggleHard(word.id);
      else if (!picked && n >= 1 && n <= options.length) answer(label(options[n - 1]));
      else if (picked && (e.key === "Enter" || e.key === " ")) next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!word) {
    return (
      <View style={s.page}>
        <View style={signFrame}>
          <View style={signInner}>
            <Text style={s.lemma}>Fertig!</Text>
            <Text style={s.sub}>
              {firstTry} of {total} right on the first try
            </Text>
          </View>
        </View>
        <Pressable style={s.cta} onPress={onExit}>
          <Text style={s.ctaText}>Back to overview</Text>
        </Pressable>
      </View>
    );
  }

  const len = word.lemma.length;
  const size = sz(len > 22 ? 28 : len > 14 ? 36 : len > 9 ? 46 : 58);
  const arLen = word.arabic.length;
  const arSize = sz(arLen > 24 ? 28 : arLen > 14 ? 36 : 48);
  const isWrong = picked && picked !== ans;
  const isHard = !!hard[word.id];

  return (
    <View style={s.page}>
      <View style={s.top}>
        <Pressable onPress={onExit} hitSlop={12} accessibilityLabel="End session">
          <Text style={s.close}>✕</Text>
        </Pressable>
        <View style={s.track}>
          <View style={[s.fill, { width: `${(done / total) * 100}%` }]} />
        </View>
        <Text style={s.count}>
          {done}/{total}
        </Text>
        <Pressable
          onPress={() => onToggleHard(word.id)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityState={{ selected: isHard }}
          style={[s.hard, isHard && s.hardOn]}
        >
          <Text style={[s.hardText, isHard && { color: C.ink }]}>{isHard ? "★ Hard word" : "☆ Mark as hard"}</Text>
        </Pressable>
      </View>

      <View style={signFrame}>
        <View style={signInner}>
          {reverse ? (
            <Text style={[s.arPrompt, { fontSize: arSize, lineHeight: arSize * 1.4 }]}>{word.arabic}</Text>
          ) : (
            <>
              {word.article && <Text style={[s.article, { color: C[word.article] }]}>{word.article}</Text>}
              <Text style={[s.lemma, { fontSize: size, lineHeight: size * 1.1 }]}>{word.lemma}</Text>
              {word.plural && <Text style={s.sub}>{word.plural === "-" ? "Plural same as singular" : `Plural ${word.plural}`}</Text>}
            </>
          )}
        </View>
      </View>

      <Text style={[s.english, !picked && { opacity: 0 }]}>{word.english || " "}</Text>

      <View style={s.options}>
        {options.map((o, i) => {
          const opt = label(o);
          const isAnswer = picked && opt === ans;
          const isPickedWrong = picked === opt && !isAnswer;
          const lit = isAnswer || isPickedWrong;
          return (
            <Pressable
              key={opt}
              onPress={() => answer(opt)}
              style={({ pressed }) => [
                s.option,
                pressed && !picked && { borderColor: C.ink },
                isAnswer && { backgroundColor: C.right, borderColor: C.right },
                isPickedWrong && { backgroundColor: C.wrong, borderColor: C.wrong },
                picked && !isAnswer && !isPickedWrong && { opacity: 0.45 },
              ]}
            >
              <Text style={[s.key, (isAnswer || isPickedWrong) && { color: "#fff" }]}>{i + 1}</Text>
              {reverse ? (
                <Text style={[s.optionDe, lit && { color: "#fff" }]}>
                  {o.article && <Text style={{ color: lit ? "#fff" : C[o.article] }}>{o.article} </Text>}
                  {o.lemma}
                </Text>
              ) : (
                <Text style={[s.optionText, lit && { color: "#fff" }]}>{opt}</Text>
              )}
            </Pressable>
          );
        })}
      </View>

      {isWrong ? (
        <Pressable style={s.cta} onPress={next}>
          <Text style={s.ctaText}>Next</Text>
        </Pressable>
      ) : (
        !picked && (
          <Pressable onPress={skipKnown} style={s.skip}>
            <Text style={s.skipText}>I already know this word</Text>
          </Pressable>
        )
      )}
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, width: "100%", maxWidth: sz(460), alignSelf: "center", padding: sz(20), paddingTop: sz(32), gap: sz(16) },
  top: { flexDirection: "row", alignItems: "center", gap: sz(14) },
  close: { fontSize: sz(20), color: C.muted },
  track: { flex: 1, height: sz(8), borderRadius: sz(4), backgroundColor: C.line, overflow: "hidden" },
  fill: { height: "100%", backgroundColor: C.ink },
  count: { fontFamily: DIN, fontSize: sz(16), color: C.muted, minWidth: sz(44), textAlign: "right" },
  hard: { borderWidth: 2, borderColor: C.line, borderRadius: sz(20), paddingVertical: sz(5), paddingHorizontal: sz(10) },
  hardOn: { backgroundColor: C.sign, borderColor: C.ink },
  hardText: { fontFamily: DIN, fontSize: sz(14), color: C.muted },
  article: { fontFamily: DIN, fontSize: sz(22), fontWeight: "700", marginBottom: sz(2) },
  lemma: { fontFamily: DIN, fontSize: sz(58), fontWeight: "700", color: C.ink, textAlign: "center" },
  sub: { fontFamily: DIN, fontSize: sz(18), color: C.ink, marginTop: sz(6) },
  english: { fontSize: sz(16), color: C.muted, textAlign: "center", minHeight: sz(22) },
  options: { gap: sz(10) },
  option: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderWidth: 2,
    borderColor: C.line,
    borderRadius: sz(12),
    paddingVertical: sz(14),
    paddingHorizontal: sz(16),
  },
  key: { fontFamily: DIN, fontSize: sz(14), color: C.muted, width: sz(20) },
  arPrompt: { fontWeight: "700", color: C.ink, textAlign: "center", writingDirection: "rtl" },
  optionDe: { flex: 1, fontFamily: DIN, fontSize: sz(22), color: C.ink },
  optionText: { flex: 1, fontSize: sz(22), color: C.ink, textAlign: "right", writingDirection: "rtl" },
  cta: { backgroundColor: C.ink, borderRadius: sz(12), paddingVertical: sz(16), alignItems: "center" },
  ctaText: { fontFamily: DIN, color: "#fff", fontSize: sz(20), fontWeight: "700" },
  skip: { alignItems: "center", paddingVertical: sz(10) },
  skipText: { fontSize: sz(15), color: C.muted, textDecorationLine: "underline" },
});
