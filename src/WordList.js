import React from "react";
import { View, Text, Pressable, FlatList, StyleSheet } from "react-native";
import { C, DIN, sz } from "./theme";

const DAY = 864e5;
const when = (due, now) => {
  const d = Math.ceil((due - now) / DAY);
  return d <= 0 ? "due now" : d === 1 ? "tomorrow" : `in ${d} days`;
};

export function WordRow({ word, meta, metaColor = C.muted, last }) {
  return (
    <View style={[s.row, last && { borderBottomWidth: 0 }]}>
      <Text style={s.de} numberOfLines={2}>
        {word.article && <Text style={{ color: C[word.article] }}>{word.article} </Text>}
        {word.lemma}
      </Text>
      <View style={s.right}>
        <Text style={s.ar} numberOfLines={2}>
          {word.arabic}
        </Text>
        {meta ? <Text style={[s.meta, { color: metaColor }]}>{meta}</Text> : null}
      </View>
    </View>
  );
}

export default function WordList({ title, empty, items, now, onBack, action }) {
  return (
    <View style={s.page}>
      <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button" style={s.backBtn}>
        <Text style={s.back}>‹ Back</Text>
      </Pressable>
      <Text style={s.title}>
        {title} <Text style={s.count}>{items.length}</Text>
      </Text>
      {action && items.length > 0 && (
        <Pressable style={({ pressed }) => [s.action, pressed && { opacity: 0.8 }]} onPress={action.onPress}>
          <Text style={s.actionText}>{action.label}</Text>
        </Pressable>
      )}
      <FlatList
        data={items}
        keyExtractor={(x) => x.word.id}
        style={s.list}
        contentContainerStyle={items.length ? s.card : null}
        initialNumToRender={30}
        renderItem={({ item, index }) => (
          <WordRow
            word={item.word}
            last={index === items.length - 1}
            meta={item.card ? when(item.card.due, now) + (item.card.lapses ? `  ×${item.card.lapses}` : "") : null}
            metaColor={item.card && item.card.lapses ? C.wrong : C.muted}
          />
        )}
        ListEmptyComponent={<Text style={s.empty}>{empty}</Text>}
      />
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, width: "100%", maxWidth: sz(460), alignSelf: "center", padding: sz(20), paddingTop: sz(32), gap: sz(12) },
  backBtn: { alignSelf: "flex-start" },
  back: { fontFamily: DIN, fontSize: sz(18), color: C.muted },
  title: { fontFamily: DIN, fontSize: sz(28), fontWeight: "700", color: C.ink },
  count: { color: C.muted },
  action: { backgroundColor: C.ink, borderRadius: sz(12), paddingVertical: sz(16), alignItems: "center" },
  actionText: { fontFamily: DIN, color: "#fff", fontSize: sz(20), fontWeight: "700" },
  list: { flex: 1 },
  card: { backgroundColor: C.card, borderRadius: sz(12), paddingHorizontal: sz(16) },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: sz(10),
    paddingVertical: sz(12),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  de: { flex: 1, fontFamily: DIN, fontSize: sz(18), color: C.ink },
  right: { flex: 1, alignItems: "flex-end" },
  ar: { fontSize: sz(18), color: C.ink, textAlign: "right", writingDirection: "rtl" },
  meta: { fontFamily: DIN, fontSize: sz(14), textAlign: "right", marginTop: sz(2) },
  empty: { fontSize: sz(16), color: C.muted, textAlign: "center", marginTop: sz(40) },
});
