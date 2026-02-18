# SecondBrain

A mobile Personal Knowledge Management app built with React Native and Expo. Capture, organize, and connect your ideas with markdown notes, tags, folders, and bi-directional linking.

## Features

- **Markdown Notes** - Create and edit notes with a full markdown editor and live preview. Formatting toolbar for headings, bold, italic, lists, code blocks, and more.
- **Tags & Folders** - Organize notes with colored tags and hierarchical folders. Assign multiple tags per note and nest folders.
- **Bi-directional Linking** - Link notes using `[[wiki-style]]` syntax. Backlinks are automatically tracked and displayed on each note.
- **Full-text Search** - Search across all note titles and content with FTS5. Filter results by tags and folders.
- **Offline-first** - All data is stored locally in SQLite. No account or internet connection required.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- iOS Simulator (macOS) or Android Emulator, or [Expo Go](https://expo.dev/go) on a physical device

## Getting Started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go)

## Project Structure

```
app/                    # Expo Router screens (file-based routing)
  (tabs)/               # Tab navigator (Notes, Search, Settings)
  note/                 # Note create and detail screens
  folder/               # Folder contents screen
src/
  database/             # SQLite client, schema, and repository modules
  stores/               # Zustand state management
  components/           # Reusable UI components
  hooks/                # Custom React hooks
  types/                # TypeScript interfaces
  utils/                # Helpers (dates, IDs, wiki-link parsing)
constants/              # Theme colors
```

## Tech Stack

- **Expo SDK 54** with Expo Router v6
- **expo-sqlite** with FTS5 full-text search
- **Zustand** for state management
- **react-native-markdown-display** for markdown rendering
- **TypeScript** throughout
