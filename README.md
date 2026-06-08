# LexiTech Dictionary App

A cross-platform dictionary mobile application built with **Expo SDK 52 / React Native** + **Expo Router**.

## Features
- 🔍 Search English words via [Free Dictionary API](https://api.dictionaryapi.dev)
- 📖 View definitions, parts of speech, example sentences
- 🔊 Audio pronunciation playback
- 💾 Save words to your personal collection
- 🕒 Search history with quick re-search
- ⚙️ Settings screen
- 📱 Works on Android, iOS, and **Web**

## Project Structure

```
LexiTechDictionary/
├── app/
│   ├── _layout.js               # Root layout
│   └── (tabs)/
│       ├── _layout.js           # Tab bar navigation
│       ├── index.js             # Search / Home screen
│       ├── history.js           # Search history screen
│       ├── saved.js             # Saved words screen
│       ├── settings.js          # Settings screen
│       └── word/
│           └── [word].js        # Word detail + Not Found screens
├── utils/
│   ├── api.js                   # Dictionary API (axios)
│   ├── storage.js               # AsyncStorage helpers
│   └── theme.js                 # Design tokens (colors, typography, spacing)
├── app.json
├── babel.config.js
└── package.json
```

## Setup & Run

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (optional)

### Install & Start

```bash
# 1. Install dependencies
npm install

# 2. Start the app
npx expo start

# Web (recommended for initial testing)
npx expo start --web

# Android
npx expo start --android

# iOS
npx expo start --ios
```

### Testing on Web
Press `w` in the terminal after running `npx expo start`, or use `npx expo start --web` directly.

### Testing on Physical Device
1. Install **Expo Go** from App Store / Google Play
2. Scan the QR code shown in the terminal
3. The app will load on your device

## API Used
**Free Dictionary API** — No auth required, no rate limits  
`GET https://api.dictionaryapi.dev/api/v2/entries/en/{word}`

## Design System
Follows the **LexiTech Clarity** design spec:
- Primary: `#005bbf`
- Background: `#faf9fd`
- Typography: Inter (system font fallback)
- Spacing: 8px base rhythm
