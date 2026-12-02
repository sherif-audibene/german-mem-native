import React from "react";
import { View, Text, Pressable, StyleSheet, Switch } from "react-native";
import { C, DIN, signFrame, signInner, sz } from "./theme";

export default function Home({ summary, streak, todayCount, queueSize, weak, random, onRandom, onStart, onPractice }) {
  const newToday = Math.max(0, queueSize - summary.due);
  const label =
    queueSize === 0
      ? "All done. Come back tomorrow"
      : summary.due > 0
      ? `Review ${Math.min(summary.due, queueSize)}${newToday ? ` + learn ${newToday} new` : ""}`
      : `Learn ${newToday} new words`;

  return (
    <View style={s.page}>
      <Text style={s.brand}>GermanMem</Text>

      <View style={signFrame}>
        <View style={signInner}>
          <Text style={s.signSmall}>Wörter gelernt</Text>
          <Text style={s.signBig}>{summary.known}</Text>
          <Text style={s.signSmall}>von {summary.total}</Text>
        </View>
      </View>

      <View style={s.rows}>
        <Row label="Due for review" value={summary.due} />
        <Row label="Still learning" value={summary.learning} />
        <Row label="Not seen yet" value={summary.fresh} />
        <Row label="Answered today" value={todayCount} />
        <Row label="Streak" value={`${streak} ${streak === 1 ? "day" : "days"}`} last />
      </View>

      <Pressable
        style={({ pressed }) => [s.cta, queueSize === 0 && s.ctaOff, pressed && { opacity: 0.8 }]}
        onPress={onStart}
        disabled={queueSize === 0}
      >
        <Text style={s.ctaText}>{label}</Text>
      </Pressable>
      <Text style={s.hint}>
        Words you get right come back after 1, 3, 7, 14, 30 and 90 days. Words you miss come back the
        same session.
      </Text>

      <View style={[s.rows, s.row, { borderBottomWidth: 0, alignItems: "center" }]}>
        <Text style={s.rowLabel}>Random order</Text>
        <Switch
          value={random}
          onValueChange={onRandom}
          trackColor={{ false: C.line, true: C.ink }}
          thumbColor={random ? C.sign : "#fff"}
          accessibilityLabel="Random order"
          style={{ transform: [{ scale: sz(13) / 10 }] }}
        />
      </View>

      {weak.length > 0 && (
        <View style={{ gap: sz(12) }}>
          <Text style={s.heading}>Words you keep missing</Text>
          <View style={s.rows}>
            {weak.map((w, i) => (
              <View key={w.id} style={[s.row, i === weak.length - 1 && { borderBottomWidth: 0 }]}>
                <Text style={s.weakDe} numberOfLines={1}>
                  {w.article && <Text style={{ color: C[w.article] }}>{w.article} </Text>}
                  {w.lemma}
                </Text>
                <Text style={s.weakAr} numberOfLines={1}>{w.arabic}</Text>
                <Text style={s.weakCount}>×{w.lapses}</Text>
              </View>
            ))}
          </View>
          <Pressable style={({ pressed }) => [s.secondary, pressed && { opacity: 0.8 }]} onPress={onPractice}>
            <Text style={s.secondaryText}>Practice these {weak.length}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const Row = ({ label, value, last }) => (
  <View style={[s.row, last && { borderBottomWidth: 0 }]}>
    <Text style={s.rowLabel}>{label}</Text>
    <Text style={s.rowValue}>{value}</Text>
  </View>
);

const s = StyleSheet.create({
  page: { flex: 1, width: "100%", maxWidth: sz(460), alignSelf: "center", padding: sz(20), paddingTop: sz(48), paddingBottom: sz(48), gap: sz(20) },
  brand: { fontFamily: DIN, fontSize: sz(22), fontWeight: "700", color: C.ink },
  signSmall: { fontFamily: DIN, fontSize: sz(20), color: C.ink },
  signBig: { fontFamily: DIN, fontSize: sz(88), fontWeight: "700", color: C.ink, lineHeight: sz(96) },
  rows: { backgroundColor: C.card, borderRadius: sz(12), paddingHorizontal: sz(16) },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: sz(12),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  rowLabel: { fontSize: sz(16), color: C.muted },
  rowValue: { fontFamily: DIN, fontSize: sz(18), fontWeight: "700", color: C.ink },
  cta: { backgroundColor: C.ink, borderRadius: sz(12), paddingVertical: sz(18), alignItems: "center" },
  ctaOff: { backgroundColor: C.muted },
  ctaText: { fontFamily: DIN, color: "#fff", fontSize: sz(20), fontWeight: "700" },
  heading: { fontFamily: DIN, fontSize: sz(20), fontWeight: "700", color: C.ink, marginTop: sz(8) },
  weakDe: { flex: 1, fontFamily: DIN, fontSize: sz(18), color: C.ink },
  weakAr: { flex: 1, fontSize: sz(18), color: C.ink, textAlign: "right", writingDirection: "rtl" },
  weakCount: { fontFamily: DIN, fontSize: sz(16), color: C.wrong, width: sz(40), textAlign: "right" },
  secondary: { borderWidth: 2, borderColor: C.ink, borderRadius: sz(12), paddingVertical: sz(16), alignItems: "center" },
  secondaryText: { fontFamily: DIN, color: C.ink, fontSize: sz(20), fontWeight: "700" },
  hint: { fontSize: sz(13), color: C.muted, lineHeight: sz(19), textAlign: "center" },
});
