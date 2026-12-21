---
title: Frontend architecture
type: explanation
sidebar_position: 6
provenance: ai-generated
inFlux: "Frontend architecture section for FreeMoCap core is a work in progress for version alpha. It's expected to stabilize by beta."
history:
  - date: "2026-12-20"
    against: "freemocap paul/qa (v2.0.0-alpha.26): store.ts (18 active slices, 3 listener middlewares incl. calibrationSelectionListenerMiddleware), ServerContextProvider.tsx (thin consumer of @freemocap/client TransportService), AppContent.tsx (TutorialProvider + TourController), SidePanelContent.tsx (6 measured resizable sections), check-ui-styles.mjs style guard. Rewritten to replace stale alpha.21/alpha.25 claims."
  - date: "2026-10-14"
    against: "freemocap main at v2.0.0-alpha.25 (75c8acc2): store.ts (ffmpeg slice added, 14 reducers)."
  - date: "2026-08-26"
    against: "re-checked against freemocap-ui source at v2.0.0-alpha.21."
draft: false
---

<!-- vale Vale.Terms = NO -->
# Frontend architecture
<!-- vale Vale.Terms = YES -->

`freemocap-ui/` is a React 19 + TypeScript application rendered inside Electron (or a browser during development). It uses `HashRouter` because Electron loads the renderer bundle over `file://`.

## Provider hierarchy and layout

`main.tsx` and `src/app/` nest providers in order:
1. Redux `Provider` (`src/app/App.tsx`)
2. `ServerContextProvider` (thin consumer of `@freemocap/client`'s `TransportService`)
3. `AppContent` -> `HashRouter` -> `AutoUpdateProvider` -> `TutorialProvider` -> `PlaybackProvider` -> `BasePanelLayout` -> `BaseContentRouter` (plus `WelcomeModal`, `SettingsModal`, `TourController`, `UpdateBanner`, and `PipelineProgressSnackbar`)

`BasePanelLayout` uses `react-resizable-panels` for a collapsible left sidebar, main page area, and collapsed-by-default bottom console (D3 framerate charts + log terminal). Three routes exist in `BaseContentRouter.tsx`: `/streaming`, `/playback`, and `/active-recording`.

In `SidePanelContent.tsx`, six route-filtered sidebar sections (`recordings`, `cameras`, `calibration`, `recording_path`, `recording_control`, `process_mocap`) are measured by a `ResizeObserver` so `cameras` and `recordings` keep a guaranteed minimum height until the user drags a divider.

## State split: Redux, Context, and refs

| Mechanism | Use for | Notes |
| --- | --- | --- |
| **Redux (`src/store/`)** | Configuration, server state snapshots, active recording, playback bundle cache, task progress, persisted settings | 18 active slices; use `useAppDispatch` / `useAppSelector` |
| **React Context** | Subtree state (`PlaybackContext`, `AutoUpdateContext`, `TutorialProvider`, `ViewportStateContext`) | Scoped without polluting global Redux |
| **Refs + subscriber sets** | 30-60 FPS camera bitmaps, keypoints, resolved model frames, diagnostics | Lives in `ServerContextProvider` so Three.js and `<canvas>` tiles update without React re-renders |

### Redux store (`src/store/store.ts`)

Registers **18 active slice reducers** (plus an unregistered `theme` directory on disk):
`cameras`, `recording`, `videos` (legacy, superseded by `playbackData`), `realtime`, `connection`, `calibration`, `mocap`, `locale`, `pipelines`, `blender`, `ffmpeg`, `recordingStatus`, `activeRecording`, `playbackData`, `model`, `convention`, `cameraLayout`, and `processingStages`.

Three listener middlewares run on dispatch:
- **`cameraConfigListenerMiddleware` (350ms debounce):** applies `desiredConfig` updates to the backend when `autoApply` is enabled.
- **`calibrationSelectionListenerMiddleware`:** resets default calibration selection on active-recording change and pushes manual calibration changes to an active realtime pipeline.
- **`persistenceListenerMiddleware` (300ms debounce):** saves selected state (`pipelines.dismissals`, `activeRecording`, `recording.config`, `recording.directory`, `calibration.config`, `mocap.config`, `cameras.filterVirtualCameras`, `blender.settings`) to `localStorage` under the `freemocap:` prefix.

## Styling and automated guard

Styling uses global CSS imported through `src/styles/App.css`, layered CSS custom property tokens in `color.css`, SVG mask icons in `icons.css`, and hand-written utility classes (no Tailwind, CSS Modules, or MUI).

`npm run test:styles` (`tools/check-ui-styles.mjs`) enforces zero undefined `var(--...)` references, blocks new raw hex literals outside `color.css`, and checks icon filename casing for cross-platform builds.

## Backend communication (`@freemocap/client`)

The UI imports its HTTP, CBOR WebSocket, and recording client from the local `packages/freemocap-client` workspace package (built before the UI via `npm run build:client`):
- **HTTP:** typed operations for capture, import, calibration, processing, playback, exports, and task cancellation. See [REST API](/reference/rest-api).
- **WebSocket:** `TransportService` owns the socket, `MessageDecoder` validates CBOR payloads and reconciles unchanged metadata, and `FrameResolver` joins channel rows to model definitions. `ServerContextProvider` subscribes to decoded frames, updates Redux for low-frequency metadata (`connection`, `model`, `convention`, `cameraLayout`, `pipelines`), decodes camera frames off the main thread (`frame-decode.worker.ts`), and transfers numerical frames to `ThreeJsCanvas` via `viewport-frame-transfer.ts`. See [WebSocket API](/reference/websocket-api).
- **Electron IPC:** tRPC proxy for file dialogs, native menus, and auto-updates (no-ops in browser dev mode).

[← Architecture overview](/build/architecture)
