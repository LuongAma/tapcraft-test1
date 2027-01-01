# Tapcraft Test1

Tap Craft game `tapcraft-test1` (Cocos Creator 4.0.0-beta.1), made with `com.amanotes.tapcraft-kit`.

## Commands

```bash
npm install
npx tapcraft build ios          # android, or all
npx tapcraft check              # the Tap Craft rules; no errors before publishing
npx tapcraft serve              # internal Tap Craft app → Settings → Dev content server
npx tapcraft pack all           # pack zips for create_build + remote files checked on the CDN
npx tapcraft init               # after npm update tapcraft (the kit): refresh its build templates and presets
```

No Xcode, Android SDK or Java is needed: `build` makes packs, and the Tap Craft app runs them. Linux setup: `node_modules/tapcraft/docs/linux.md`.

Publishing (game, builds, versions, store page) goes through the `tap-craft` MCP server.

## Code

The kit's runtime is the npm package, installed under the alias `tapcraft` (`package.json`: `"tapcraft": "npm:com.amanotes.tapcraft-kit@^2.1.0"`). Games use one object:

```ts
import { tc } from 'tapcraft';
```

`tc.ready()` once the menu accepts input (the kit boots itself and reports the first frame), `tc.lifecycle` (`state`, `gameplayStart` / `gameplayStop`, `exit()`, `onPause` / `onResume`), `tc.ads` (`showInterstitial`, `showRewarded`: results are values, never exceptions), `tc.storage` (synchronous, written to disk by the kit), `tc.content` (remote bundles, data JSON), `tc.system` (locale, safe area), `tc.screen` (orientation), and the capabilities `tc.haptics`, `tc.analytics`, `tc.iap`, `tc.profile`, `tc.remoteConfig` (each with `available`). Enums (`HapticImpact`, `LifecycleState`, `ErrorCode`, …) come from the same import. Unit tests: `import { createTestHost } from 'tapcraft/testing'`. `assets/scripts/Boot.ts` uses the essentials. Sound: `tc.audio` is the mixer for clips, streams and instruments; the how-to is `node_modules/tapcraft/docs/guides/audio.md` and the specification `node_modules/tapcraft/docs/capabilities/audio.md`.

## Layout

| Path | What |
|---|---|
| `assets/boot/boot.scene` | start scene: loading UI, then the menu |
| `assets/scripts/` | all code (the kit is in `node_modules/tapcraft`, never copied into `assets/`) |
| `assets/core/` | local bundle `core` (preset `hub-local`): add it to `game.json` `local` |
| `assets/content/<bundle>/` | remote bundles (preset `hub-remote`), assets only, no scripts |
| `files/data/` | JSON read with `tc.content.json('data/…')`; live within 60 s of upload, no build (upload to `miniapps/<slug>/data/`) |
| `files/assets/` | URLs via `tc.content.url('assets/…')` (upload to `miniapps/<slug>/assets/`) |
| `game.json` | `id` (permanent slug), `orientation` (`portrait` or `landscape`, the start orientation), optional `orientations` (the ones `tc.screen.setOrientation` may switch to), `local`, `prefetch`, budgets |

## Content plan

| Content | Size | First needed | Local / remote |
|---|---|---|---|
| boot + menu | | at launch | local |
