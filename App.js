import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import raw from "./assets/words.json";
import { parseWords, grade, markKnown, buildQueue, summarize, bumpDay, currentStreak } from "./src/srs";
import { C } from "./src/theme";
import Home from "./src/Home";
import Session from "./src/Session";

const words = parseWords(raw);
const byId = Object.fromEntries(words.map((w) => [w.id, w]));
const KEY = "progress:v1";

export default function App() {
  const [progress, setProgress] = useState(null); // { cards: {id: {box, due, lapses}}, stats }
  const [queue, setQueue] = useState(null); // non-null while a session runs

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => setProgress(v ? JSON.parse(v) : { cards: {}, stats: null }))
      .catch(() => setProgress({ cards: {}, stats: null }));
  }, []);

  useEffect(() => {
    if (progress) AsyncStorage.setItem(KEY, JSON.stringify(progress)).catch(console.error);
  }, [progress]);

  const update = (id, fn) =>
    setProgress((p) => ({ cards: { ...p.cards, [id]: fn(p.cards[id]) }, stats: bumpDay(p.stats) }));

  const now = Date.now();
  const summary = useMemo(() => progress && summarize(words, progress.cards, now), [progress, queue]);
  const nextQueue = useMemo(() => progress && buildQueue(words, progress.cards, now), [progress, queue]);

  if (!progress) return null;
  const today = progress.stats && progress.stats.day === new Date().toDateString() ? progress.stats.count : 0;

  return (
    <SafeAreaView style={s.root}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={s.scroll}>
        {queue ? (
          <Session
            initialQueue={queue}
            words={words}
            byId={byId}
            onGrade={(id, ok) => update(id, (c) => grade(c, ok))}
            onKnown={(id) => update(id, () => markKnown())}
            onExit={() => setQueue(null)}
          />
        ) : (
          <Home
            summary={summary}
            streak={currentStreak(progress.stats)}
            todayCount={today}
            queueSize={nextQueue.length}
            onStart={() => setQueue(nextQueue)}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1 },
});
