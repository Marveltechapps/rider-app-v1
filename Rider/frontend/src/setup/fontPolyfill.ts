import ExpoFontLoader from "expo-font/build/ExpoFontLoader";

// Expo SDK versions prior to the new font loader don't expose getLoadedFonts on native.
// Vector icons rely on it, so polyfill to avoid runtime crashes.
if (
  ExpoFontLoader &&
  typeof (ExpoFontLoader as any).getLoadedFonts !== "function"
) {
  (ExpoFontLoader as any).getLoadedFonts = () => [];
}


