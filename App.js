import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import raw from "./assets/words.json";
import { weakWords, parseWords, grade, markKnown, buildQueue, summarize, bumpDay, currentStreak } from "./src/srs";
import { C } from "./src/theme";
import Home from "./src/Home";
import Session from "./src/Session";

const words = parseWords(raw);
const byId = Object.fromEntries(words.map((w) => [w.id, w]));
const KEY = "progress:v1";

export default function App() {
  const [progress, setProgress] = useState(null); // { cards: {id: {box, due, lapses}}, stats }
  const [session, setSession] = useState(null); // { queue, practice } while a session runs

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => setProgress(v ? JSON.parse(v) : { cards: {}, stats: null }))
      .catch(() => setProgress({ cards: {}, stats: null }));
  }, []);

  useEffect(() => {
    if (progress) AsyncStorage.setItem(KEY, JSON.stringify(progress)).catch(console.error);
  }, [progress]);

  const update = (id, fn) =>
    setProgress((p) => ({ ...p, cards: { ...p.cards, [id]: fn(p.cards[id]) }, stats: bumpDay(p.stats) }));
  const random = !!(progress && progress.settings && progress.settings.random);
  const setRandom = (v) => setProgress((p) => ({ ...p, settings: { ...p.settings, random: v } }));

  const now = Date.now();
  const summary = useMemo(() => progress && summarize(words, progress.cards, now), [progress, session]);
  const nextQueue = useMemo(() => progress && buildQueue(words, progress.cards, now, { random }), [progress, session]);
  const weak = useMemo(() => progress && weakWords(words, progress.cards), [progress, session]);

  if (!progress) return null;
  const today = progress.stats && progress.stats.day === new Date().toDateString() ? progress.stats.count : 0;

  return (
    <SafeAreaView style={s.root}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={s.scroll}>
        {session ? (
          <Session
            initialQueue={session.queue}
            words={words}
            byId={byId}
            // practice: a miss still resets the word, but a hit doesn't push its next review out early
            onGrade={(id, ok) => update(id, (c) => (session.practice && ok ? c : grade(c, ok)))}
            onKnown={(id) => update(id, () => markKnown())}
            onExit={() => setSession(null)}
          />
        ) : (
          <Home
            summary={summary}
            streak={currentStreak(progress.stats)}
            todayCount={today}
            queueSize={nextQueue.length}
            weak={weak.map((w) => ({ ...w, lapses: progress.cards[w.id].lapses }))}
            random={random}
            onRandom={setRandom}
            onStart={() => setSession({ queue: nextQueue })}
            onPractice={() => setSession({ queue: weak.map((w) => w.id), practice: true })}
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
