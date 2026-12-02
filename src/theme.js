import { Platform } from "react-native";

// Ortsschild palette: German town-sign yellow + black, article colors are the classic learner convention
export const C = {
  bg: "#E9ECEF",
  sign: "#FFCC00",
  ink: "#000000",
  muted: "#5B6470",
  line: "#C9CFD6",
  card: "#FFFFFF",
  right: "#1E7F3C",
  wrong: "#C8241A",
  der: "#1D4ED8",
  die: "#C8241A",
  das: "#1E7F3C",
};

export const DIN = Platform.select({
  ios: "DIN Alternate",
  android: "sans-serif-condensed",
  default: '"DIN Alternate", "DIN 1451", "Roboto Condensed", "Arial Narrow", sans-serif',
});

export const signFrame = {
  backgroundColor: C.sign,
  borderRadius: 14,
  padding: 6,
  width: "100%",
};
export const signInner = {
  borderWidth: 3,
  borderColor: C.ink,
  borderRadius: 9,
  paddingVertical: 22,
  paddingHorizontal: 20,
  alignItems: "center",
};
