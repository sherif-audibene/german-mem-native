import React from "react";
import { View, Text, Pressable, StyleSheet, Switch } from "react-native";
import { C, DIN, sz } from "./theme";

export default function Settings({ random, onRandom, reverse, onReverse, autoplay, onAutoplay, onBack }) {
  return (
    <View style={s.page}>
      <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button" style={s.backBtn}>
        <Text style={s.back}>‹ Back</Text>
      </Pressable>
      <Text style={s.title}>Settings</Text>
      <View style={s.rows}>
        <Toggle label="Random order" value={random} onChange={onRandom} />
        <Toggle label="Show Arabic, pick German" value={reverse} onChange={onReverse} />
        <Toggle label="Play pronunciation automatically" value={autoplay} onChange={onAutoplay} last />
      </View>
      <Text style={s.hint}>Tap the German word in a session to hear it again.</Text>
    </View>
  );
}

const Toggle = ({ label, value, onChange, last }) => (
  <View style={[s.row, last && { borderBottomWidth: 0 }]}>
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

const s = StyleSheet.create({
  page: { flex: 1, width: "100%", maxWidth: sz(460), alignSelf: "center", padding: sz(20), paddingTop: sz(32), gap: sz(12) },
  backBtn: { alignSelf: "flex-start" },
  back: { fontFamily: DIN, fontSize: sz(18), color: C.muted },
  title: { fontFamily: DIN, fontSize: sz(28), fontWeight: "700", color: C.ink },
  rows: { backgroundColor: C.card, borderRadius: sz(12), paddingHorizontal: sz(16) },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: sz(10),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  rowLabel: { flex: 1, fontSize: sz(16), color: C.muted },
  hint: { fontSize: sz(13), color: C.muted, textAlign: "center" },
});
