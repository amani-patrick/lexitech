# LexiTech Dictionary — Design & Architecture

## Overview

LexiTech Dictionary is a cross-platform React Native (Expo) mobile application that lets users search English words, view definitions, hear pronunciations, and revisit past searches. Data is sourced from the [Free Dictionary API](https://api.dictionaryapi.dev/api/v2/entries/en/).

## Data Flow

```mermaid
flowchart LR
    A[User enters word] --> B{Input valid?}
    B -->|No| C[Show validation message]
    B -->|Yes| D[Show loading indicator]
    D --> E[axios GET /entries/en/word]
    E -->|200| F[Parse JSON]
    E -->|404| G[Word not found screen]
    E -->|Network error| H[Error message + retry]
    F --> I[Store in navigation params]
    F --> J[Add to search history AsyncStorage]
    I --> K[Word detail screen]
    K --> L[Render meanings / audio / examples]
```

## Architecture

| Layer | Responsibility |
|-------|----------------|
| **Screens** (`app/(tabs)/`) | UI for search, history, settings, saved words, word details |
| **Components** | Reusable header, drawer, loading skeletons |
| **Hooks** (`hooks/useWordSearch`) | Centralized search, validation, navigation, error handling |
| **Context** (`context/DrawerContext`) | Drawer state and search history refresh |
| **Utils** (`utils/api.js`) | axios API calls, response parsing |
| **Utils** (`utils/storage.js`) | AsyncStorage for history and saved words |
| **Utils** (`utils/theme.js`) | LexiTech Clarity design tokens |

## API Endpoint

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `https://api.dictionaryapi.dev/api/v2/entries/en/{word}` | Fetch definitions, phonetics, audio, examples |

## Screens

| Screen | Route | Description |
|--------|-------|-------------|
| Search Home | `/` | Text input, search button, recent chips, drawer menu |
| Word Details | `/word/[word]` | Word, phonetics, parts of speech, definitions, examples, audio |
| Word Not Found | `/word/[word]?notFound=true` | Empty state with retry search |
| Search History | `/history` | Full history list with tap-to-search |
| Drawer Menu | Overlay | Navigation links + search history (Activity 4) |
| Saved Words | `/saved` | Bookmarked words (via drawer) |
| Settings | `/settings` | Clear history, about |

## Navigation

- **Bottom tabs:** Search, History, Settings (matches stitch design)
- **Drawer:** Hamburger menu opens slide-in drawer with Home, History, Saved Words, Settings, and searchable history list
- **Stack:** Word detail pushed on top of tabs (tab bar hidden)

## Error Handling

- Empty search → inline validation message
- 404 → dedicated not-found screen with retry
- Network failure → user-friendly message, loading hidden, retry available
- Malformed JSON → safe parse fallback, no crash
- Audio unavailable → hide speaker or show error banner

## Tech Stack

- React Native + Expo Router
- axios for HTTP
- expo-av for audio playback
- AsyncStorage for persistence
- expo-cli for testing (`npx expo start`)
