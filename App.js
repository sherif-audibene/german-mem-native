import React, { useEffect, useMemo, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, BackHandler } from "react-native";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import raw from "./assets/words.json";
import { listWords, weakWords, parseWords, grade, markKnown, buildQueue, summarize, bumpDay, currentStreak } from "./src/srs";
import { C } from "./src/theme";
import Home from "./src/Home";
import Session from "./src/Session";
import WordList from "./src/WordList";
import Settings from "./src/Settings";

const words = parseWords(raw);
const byId = Object.fromEntries(words.map((w) => [w.id, w]));
const KEY = "progress:v1";
const LISTS = {
  due: ["Due for review", "Nothing is due right now."],
  learning: ["Still learning", "No words in progress. Start a session to learn new ones."],
  hard: ["Hard words", "Mark a word as hard during a session (☆ at the top) to keep it here."],
  weak: ["Words you keep missing", "No missed words. Words you get wrong show up here until you remember them after a 7-day gap."],
  fresh: ["Not seen yet", "You've seen every word."],
  today: ["Answered today", "No answers yet today."],
  known: ["Wörter gelernt", "Words count as learned once you remember them after a 7-day gap."],
};

export default function App() {
  const [progress, setProgress] = useState(null); // { cards: {id: {box, due, lapses}}, stats }
  const [session, setSession] = useState(null); // { queue, practice } while a session runs
  const [list, setList] = useState(null); // which word list is open, see LISTS
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Android back button returns to the overview instead of closing the app
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!list && !session && !settingsOpen) return false;
      setList(null);
      setSession(null);
      setSettingsOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [list, session, settingsOpen]);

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
  const hard = (progress && progress.hard) || {}; // { id: markedAt }, kept until you unmark
  const toggleHard = (id) =>
    setProgress((p) => {
      const h = { ...p.hard };
      if (h[id]) delete h[id];
      else h[id] = Date.now();
      return { ...p, hard: h };
    });
  const reverse = !!(progress && progress.settings && progress.settings.reverse);
  const autoplay = !(progress && progress.settings && progress.settings.autoplay === false); // on unless turned off
  const setSetting = (key) => (v) => setProgress((p) => ({ ...p, settings: { ...p.settings, [key]: v } }));

  const now = Date.now();
  const summary = useMemo(() => progress && summarize(words, progress.cards, now), [progress, session]);
  const nextQueue = useMemo(() => progress && buildQueue(words, progress.cards, now, { random }), [progress, session]);
  const weak = useMemo(() => progress && weakWords(words, progress.cards), [progress, session]);
  const PRACTICE_MAX = 20; // ponytail: most-missed first; one practice round stays short

  if (!progress) return null;
  const today = listWords(words, progress.cards, "today", now).length; // words, not answers, so it matches its list

  const items = list && listWords(words, progress.cards, list, now, hard);
  if (list) {
    // outside the ScrollView: FlatList scrolls itself (Not seen yet has ~4,400 rows)
    return (
      <SafeAreaView style={s.root}>
        <StatusBar style="dark" />
        <WordList
          title={LISTS[list][0]}
          empty={LISTS[list][1]}
          items={items}
          now={now}
          onBack={() => setList(null)}
          action={
            list === "weak" || list === "hard"
              ? {
                  label: items.length > PRACTICE_MAX ? `Practice ${PRACTICE_MAX} of these` : `Practice these ${items.length}`,
                  onPress: () => {
                    // weak: most-missed first; hard: a random 20 each time so the whole list gets practised
                    const ids = items.map((x) => x.word.id);
                    if (list === "hard") ids.sort(() => Math.random() - 0.5);
                    setList(null);
                    setSession({ queue: ids.slice(0, PRACTICE_MAX), practice: true });
                  },
                }
              : null
          }
        />
      </SafeAreaView>
    );
  }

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
            onGrade={(id, ok) => update(id, (c) => (session.practice && ok ? { ...c, last: Date.now() } : grade(c, ok)))}
            onKnown={(id) => update(id, () => markKnown())}
            onExit={() => setSession(null)}
            hard={hard}
            onToggleHard={toggleHard}
            reverse={reverse}
            autoplay={autoplay}
          />
        ) : settingsOpen ? (
          <Settings
            random={random}
            onRandom={setSetting("random")}
            reverse={reverse}
            onReverse={setSetting("reverse")}
            autoplay={autoplay}
            onAutoplay={setSetting("autoplay")}
            onBack={() => setSettingsOpen(false)}
          />
        ) : (
          <Home
            summary={summary}
            streak={currentStreak(progress.stats)}
            todayCount={today}
            queueSize={nextQueue.length}
            weakCount={weak.length}
            hardCount={Object.keys(hard).length}
            onSettings={() => setSettingsOpen(true)}
            onStart={() => setSession({ queue: nextQueue })}
            onList={setList}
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
