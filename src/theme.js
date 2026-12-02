import { Platform, Dimensions } from "react-native";

// scale everything up on tablets: 1× on phones (~430dp), ~1.4× on an 800×1280dp tablet; web keeps its fixed column
// ponytail: read once at startup, rotating the device won't rescale until restart
// height bound keeps the main button on screen without scrolling
const { width, height } = Dimensions.get("window");
const k = Platform.OS === "web" ? 1 : Math.max(1, Math.min(width / 430, height / 900, 1.6));
export const sz = (n) => Math.round(n * k);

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
  borderRadius: sz(14),
  padding: sz(6),
  width: "100%",
};
export const signInner = {
  borderWidth: 3,
  borderColor: C.ink,
  borderRadius: sz(9),
  paddingVertical: sz(22),
  paddingHorizontal: sz(20),
  alignItems: "center",
};
