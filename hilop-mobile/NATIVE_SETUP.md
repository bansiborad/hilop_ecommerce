# Native projects (Android / iOS)

This folder ships **application source** compatible with React Native CLI. Generate `android/` and `ios/` using the CLI on your machine, then wire this package:

1. `npx @react-native-community/cli@15 init TempProject --version 0.76.5`
2. Copy `android/` and `ios/` from `TempProject` into `hilop-mobile/` (merge `settings.gradle` / Podfile carefully), **or** copy `src/`, `App.tsx`, `index.js`, configs from here into `TempProject` and rename the folder to `hilop-mobile`.
3. iOS: `cd ios && pod install`
4. Android: open in Android Studio, set JDK 17+, sync Gradle.

NativeWind: `metro.config.js` and `babel.config.js` are already configured for Tailwind v4 pipeline.

MMKV and Reanimated require standard RN autolinking after the native dirs exist.
