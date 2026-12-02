import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { C, DIN, signFrame, signInner } from "./theme";

export default function Home({ summary, streak, todayCount, queueSize, onStart }) {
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
  page: { flex: 1, width: "100%", maxWidth: 460, alignSelf: "center", padding: 20, paddingTop: 48, gap: 20 },
  brand: { fontFamily: DIN, fontSize: 22, fontWeight: "700", color: C.ink },
  signSmall: { fontFamily: DIN, fontSize: 20, color: C.ink },
  signBig: { fontFamily: DIN, fontSize: 88, fontWeight: "700", color: C.ink, lineHeight: 96 },
  rows: { backgroundColor: C.card, borderRadius: 12, paddingHorizontal: 16 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  rowLabel: { fontSize: 16, color: C.muted },
  rowValue: { fontFamily: DIN, fontSize: 18, fontWeight: "700", color: C.ink },
  cta: { backgroundColor: C.ink, borderRadius: 12, paddingVertical: 18, alignItems: "center" },
  ctaOff: { backgroundColor: C.muted },
  ctaText: { fontFamily: DIN, color: "#fff", fontSize: 20, fontWeight: "700" },
  hint: { fontSize: 13, color: C.muted, lineHeight: 19, textAlign: "center" },
});
