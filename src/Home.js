import React from "react";
import { View, Text, Pressable, StyleSheet, Switch } from "react-native";
import { C, DIN, signFrame, signInner, sz } from "./theme";

export default function Home({ summary, streak, todayCount, queueSize, weakCount, hardCount, random, onRandom, reverse, onReverse, onStart, onList }) {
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

      <Pressable
        style={({ pressed }) => [signFrame, pressed && { opacity: 0.85 }]}
        onPress={() => onList("known")}
        accessibilityRole="button"
        accessibilityLabel={`${summary.known} words learned, show list`}
      >
        <View style={signInner}>
          <Text style={s.signSmall}>Wörter gelernt</Text>
          <Text style={s.signBig}>{summary.known}</Text>
          <Text style={s.signSmall}>von {summary.total}</Text>
        </View>
      </Pressable>

      <View style={s.rows}>
        <Row label="Due for review" value={summary.due} onPress={() => onList("due")} />
        <Row label="Still learning" value={summary.learning} onPress={() => onList("learning")} />
        <Row label="Words you keep missing" value={weakCount} onPress={() => onList("weak")} alert={weakCount > 0} />
        <Row label="Hard words" value={hardCount} onPress={() => onList("hard")} />
        <Row label="Not seen yet" value={summary.fresh} onPress={() => onList("fresh")} />
        <Row label="Answered today" value={todayCount} onPress={() => onList("today")} />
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

      <View style={s.rows}>
        <Toggle label="Random order" value={random} onChange={onRandom} />
        <Toggle label="Show Arabic, pick German" value={reverse} onChange={onReverse} last />
      </View>
    </View>
  );
}

const Toggle = ({ label, value, onChange, last }) => (
  <View style={[s.row, { alignItems: "center" }, last && { borderBottomWidth: 0 }]}>
    <Text style={s.rowLabel}>{label}</Text>
    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{ false: C.line, true: C.ink }}
      thumbColor={value ? C.sign : "#fff"}
      accessibilityLabel={label}
      style={{ transform: [{ scale: sz(13) / 10 }] }}
    />
  </View>
);

const Row = ({ label, value, last, onPress, alert }) => (
  <Pressable
    onPress={onPress}
    disabled={!onPress}
    accessibilityRole={onPress ? "button" : undefined}
    style={({ pressed }) => [s.row, last && { borderBottomWidth: 0 }, pressed && { opacity: 0.6 }]}
  >
    <Text style={s.rowLabel}>{label}</Text>
    <Text style={[s.rowValue, alert && { color: C.wrong }]}>
      {value}
      {onPress ? <Text style={s.chevron}>  ›</Text> : null}
    </Text>
  </Pressable>
);

const s = StyleSheet.create({
  page: { flex: 1, width: "100%", maxWidth: sz(460), alignSelf: "center", padding: sz(20), paddingTop: sz(48), paddingBottom: sz(48), gap: sz(20) },
  brand: { fontFamily: DIN, fontSize: sz(22), fontWeight: "700", color: C.ink },
  signSmall: { fontFamily: DIN, fontSize: sz(20), color: C.ink },
  signBig: { fontFamily: DIN, fontSize: sz(72), fontWeight: "700", color: C.ink, lineHeight: sz(80) },
  rows: { backgroundColor: C.card, borderRadius: sz(12), paddingHorizontal: sz(16) },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: sz(10),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  rowLabel: { fontSize: sz(16), color: C.muted },
  rowValue: { fontFamily: DIN, fontSize: sz(18), fontWeight: "700", color: C.ink },
  cta: { backgroundColor: C.ink, borderRadius: sz(12), paddingVertical: sz(18), alignItems: "center" },
  ctaOff: { backgroundColor: C.muted },
  ctaText: { fontFamily: DIN, color: "#fff", fontSize: sz(20), fontWeight: "700" },
  chevron: { color: C.muted, fontWeight: "400" },
  hint: { fontSize: sz(13), color: C.muted, lineHeight: sz(19), textAlign: "center" },
});
