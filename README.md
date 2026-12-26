# Nyimbo Za Chitsitsimutso

**A responsive digital hymnbook for the web and Android.**

Nyimbo Za Chitsitsimutso brings the Malawi Assemblies of God hymn collection to modern phones, tablets, browsers, and desktop screens. The project began with a gap: older hymn apps could be difficult to use on newer Android devices and often offered limited search, interaction, language options, or access beyond mobile.

I used an indexed PDF hymnal to organize the collection into structured song data with language, category, hymn number, key, verses, and choruses. The result is a searchable, personal hymnbook built with React and Capacitor.

## At a glance

| | |
| --- | --- |
| Platforms | Responsive web and Android |
| Hymns | 389 |
| Collection languages | Chichewa (332) and Chitumbuka (57) |
| App interface languages | English (default), Chichewa, and Chitumbuka |
| Appearance modes | Light, Dark, and AMOLED |
| Android packaging | Capacitor |

## Features

- **Find hymns quickly:** Search by title, hymn number, lyrics, or category; narrow results by language and revisit recent searches.
- **Browse by collection:** Explore hymns organized into categories and language-specific libraries.
- **Read comfortably:** Open a focused lyric reader with verse and chorus navigation, adjustable text size, and a desktop split-pane layout.
- **Make it personal:** Save favorites, create playlists, mark hymns as known, and track reading activity and streaks.
- **Choose your experience:** Switch between English, Chichewa, and Chitumbuka for the app interface, and choose Light, Dark, or AMOLED appearance.
- **Adapt to the screen:** Use bottom navigation on smaller screens and a labeled sidebar on desktop, with layouts designed for phones, tablets, and wider displays.
- **Use familiar navigation:** Swipe between main tabs on touch devices; Android back navigation returns through the reader and app sections.
- **Keep personal data on the device:** Preferences, favorites, playlists, known hymns, and reading history are stored locally in the browser or app.

## Technology

- React 19
- Vite 8
- Capacitor 8 for Android
- Tailwind CSS 4
- Motion for interface transitions
- Lucide React icons

## Run locally

### Requirements

- Node.js and npm
- Android Studio and the Android SDK for Android builds

### Web development

```bash
npm install
npm run dev
```

Vite prints the local development URL after the server starts.

### Production web build

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`.

### Android build

Build the web app, synchronize it with the Android project, then open it in Android Studio:

```bash
npm install
npm run build
npx cap sync android
npx cap open android
```

To build a debug APK from Linux or macOS:

```bash
cd android
./gradlew assembleDebug
```

The APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

## Project structure

```text
src/
  assets/       App artwork and source hymnal PDF
  components/   Navigation, song cards, search, and lyric reader
  context/      Shared hymn library and back-navigation state
  data/         Structured hymn catalogue
  tabs/         Library, search, profile, favorites, and playlists
  utils/        Translations, title formatting, and recent-song helpers
android/        Capacitor Android project
```

## Source material

The hymn catalogue was transcribed and structured from *Nyimbo Za Chitsitsimutso*, Volume 1, published by the Malawi Assemblies of God Literature Department. The source PDF is included in the repository:

[Chitsitsimutso by MAG press.pdf](./src/assets/Chitsitsimutso%20by%20%20MAG%20press.pdf)

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production web build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |
| `npx cap sync android` | Copy the web build and update Capacitor plugins in Android |
