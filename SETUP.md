# LexiTech Dictionary — Setup Guide (Expo SDK 54)

## Prerequisites
- Node.js 18+
- Your existing Expo CLI (SDK 54)

## Steps

```bash
# 1. Install all dependencies
npm install

# 2. Start on web (for initial testing)
npx expo start --web
```

That's it. Press **w** when the terminal shows the QR, or just use `--web` directly.

## If you get peer dependency warnings
Run this to let Expo fix version mismatches automatically:
```bash
npx expo install --fix
```

## Running on your phone
```bash
npx expo start
# Then scan the QR code with Expo Go
```

## SDK Versions Used
- expo: ~54.0.7
- react-native: 0.81.4
- react: 19.1.0
- expo-router: ~6.0.8
