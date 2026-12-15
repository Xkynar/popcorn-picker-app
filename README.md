# Popcorn Picker (mobile)

What's good at the cinema right now? This Expo app lists the movies in
theaters at **NOS Cinemas** and **UCI Cinemas** (Portugal), with their **Rotten Tomatoes** critics
and audience scores, best first.

It's the phone-sized sibling of the
[Popcorn Picker Home Assistant integration](https://github.com/Xkynar/popcorn-picker)
and uses the same data sources and title-matching rules.

## Install on Android

Download `popcorn-picker.apk` from the latest
[release](https://github.com/Xkynar/popcorn-picker-app/releases/latest) on your
phone and open it. GitHub Actions builds a new release on every push to `main`
(or a `v*` tag, or from the Actions tab: *Build APK* → *Run workflow*).

## Run it in development

1. Install **Expo Go** from the App Store or Play Store.
2. On your computer (Node 20+):
   ```bash
   npm install
   npx expo start
   ```
3. Scan the QR code with the camera (iPhone) or with Expo Go (Android).
   If your phone isn't on the same Wi-Fi, use `npx expo start --tunnel`.

Pull down to refresh. Tap a movie to open it on Rotten Tomatoes. Results are
cached for 6 hours, so the app opens instantly.

## How it works

- `src/providers/` holds one provider per cinema chain (`nos.ts` for now).
  Each returns movies with a listing for itself; `merge.ts` joins the same film
  across chains (by original title and year), so adding UCI later is a new
  provider plus one line in `providers/index.ts`. A chain that fails is skipped.
- `src/providers/uci.ts` reads today's showtimes for UCI Arrábida, El Corte
  Inglés and UBBO from the Vista service behind ucicinemas.pt. UCI only gives
  Portuguese titles, so films are matched across chains by Portuguese title
  and release date too.
- `src/api/rottenTomatoes.ts` searches RT through the public Algolia key that
  rottentomatoes.com itself uses.
- `src/api/titles.ts` does the matching: exact title before partial, release
  year before the year before, whole words only ("Up" never matches "Upgrade").
- `src/api/movies.ts` runs at most 4 lookups at a time and keeps the last known
  score when a lookup fails.

There's no backend: native apps can call both APIs directly. **The web build
(`npx expo start --web`) won't work**, because browsers block these calls (CORS).

## Development

```bash
npm test           # unit tests (jest-expo)
npm run typecheck  # tsc --noEmit
```
