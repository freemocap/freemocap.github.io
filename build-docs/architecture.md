---
title: Architecture overview
type: explanation
sidebar_position: 2
provenance: ai-generated
inFlux: "Architecture section for FreeMoCap core is a work in progress for version alpha. It's expected to stabilize by beta."
history:
  - date: "2026-12-20"
    against: "freemocap paul/qa (v2.0.0-alpha.26): freemocap_application.py (InferenceService, CameraBackendManager, StreamingOutputManager, RealtimeStartupStatus), api-boundary.mdx (59 HTTP operations), backend-websocket-server.mdx (self-describing CBOR frames), packages/freemocap-client, blender-export.mdx (self-contained installed Blender package, Parquet input). Rewritten to remove stale alpha.21/alpha.25 claims."
  - date: "2026-10-14"
    against: "freemocap main at v2.0.0-alpha.25 (75c8acc2): freemocap_application.py (sync_job_manager added, now six fields), core/pipeline/posthoc/sync_job.py and sync_job_manager.py (skelly_synchronize import, added in #879). Replaced 'SkellySync has no imports'; rest unchanged."
  - date: "2026-08-26"
    against: "FreeMoCap source at pinned tag v2.0.0-alpha.21"
draft: false
---

# Architecture overview

FreeMoCap pairs an Electron/React desktop UI (`freemocap-ui/`) with a local Python FastAPI backend (`freemocap/`). A standalone TypeScript package (`packages/freemocap-client/`) handles HTTP commands, self-describing CBOR WebSocket streaming, and recording reads.

## Polyrepo composition

| Repo | Owns | How it integrates |
| --- | --- | --- |
| `freemocap` | FastAPI backend, realtime and posthoc pipelines, React/Electron UI, `@freemocap/client` | Composition root; orchestrates all sibling libraries |
| `skellycam` | Camera backends (`Python / OpenCV` and `Rust / OpenPNP`), shared memory ring buffers, synchronized recording, worker lifecycle | Imported by the backend; HTTP routes mounted under `/skellycam` |
| `skellytracker` | 2D detection (`Tracker -> Session -> Detector` API for RTMW, MediaPipe, YOLOX, ChArUco, DLC), `SharedSessionPool`, batched inference | Imported by `freemocap/core/tracking/` and `InferenceService` |
| `skellyforge` | 3D trajectory preparation, canonical skeleton definitions, scale fitting, kinematics, and biomechanics | Imported by realtime reconstruction and the posthoc dataflow graph |
| `freemocap_blender_addon` | Blender scene and avatar export from `<recording>_data.parquet` (and legacy `.npy`) | Installed as a self-contained Extension/add-on inside the selected Blender runtime |

Supporting packages: `skelly_synchronize` (`SyncJobManager` for audio or brightness-flash video import sync), `skellylogs` (structured multi-process logging), and `skellypings` (anonymous telemetry).

Sibling documentation: [SkellyCam](/skellycam/intro), [SkellyTracker](/skellytracker/), [SkellyBlender](/skellyblender/).

```mermaid
graph TD
    subgraph Desktop["Electron shell"]
        UI["React UI (freemocap-ui/)"] --> SDK["@freemocap/client"]
    end

    subgraph Backend["Python backend (freemocap/)"]
        HTTP["FastAPI HTTP<br/>localhost:53117"]
        WS["CBOR WebSocket<br/>/websocket/connect"]
        INF["InferenceService<br/>(shared worker thread)"]
        Pipes["Realtime + Posthoc Pipelines"]
    end

    subgraph Libs["Sibling libraries"]
        CAM["SkellyCam<br/>(Python + Rust backends)"]
        TRK["SkellyTracker"]
        FRG["SkellyForge"]
    end

    SDK -->|"HTTP commands + playback"| HTTP
    SDK -->|"CBOR frames + snapshots"| WS
    HTTP --> Pipes
    WS --> Pipes
    Pipes --> INF
    INF --> TRK
    Pipes --> FRG
    Backend --> CAM
    CAM -->|"USB"| Cams["USB cameras"]
    Pipes -->|"background Blender"| Blender["Blender + installed add-on"]
```

## Repository layout (`freemocap/`)

```
freemocap/
├── freemocap/                  Python backend (api/, app/, core/, pubsub/, system/)
├── freemocap-ui/               React/TypeScript frontend + Electron shell
├── packages/freemocap-client/  Standalone TypeScript HTTP, CBOR WebSocket, and recording SDK
├── shared/                     ChArUco boards, recording contract, screenshots, packaging assets
└── freemocap-docs/             In-repo developer and architecture documentation
```

## Communication channels

- **HTTP REST (default port `53117`):** commands, configuration, recording resources, exports, task lifecycle, and recorded playback (59 public operations; OpenAPI schema at `/openapi.json`).
- **WebSocket (`/websocket/connect`):** server-to-client binary CBOR documents (`frame`, `log`, `framerate`, `app_state`, `progress`). Frames are self-describing (no separate schema handshake). Client JSON feedback supplies display sizing hints and diagnostics rather than acting as a frame-pacing ack gate.
- **Electron IPC (desktop only):** tRPC proxy for OS dialogs, native menus, and auto-updates. The core UI runs in a plain browser without Electron.

See [REST API](/reference/rest-api) and [WebSocket API](/reference/websocket-api).

## Backend state (`FreemocapApplication`)

`create_fastapi_app()` in `freemocap/app/app.py` mounts three router groups (`APP_ROUTERS`, `/freemocap`, `/skellycam`) and creates the `FreemocapApplication` singleton (`app/freemocap_application.py`):

| Field | Responsibility |
| --- | --- |
| `global_kill_flag` | Shared shutdown flag checked by all worker loops |
| `worker_registry` | Child process/thread lifecycle and main-process heartbeat |
| `inference_service` | Single managed inference thread shared across realtime and posthoc pipelines |
| `camera_group_manager` | `CameraBackendManager` switching between Python/OpenCV and Rust/OpenPNP (`skellycam`) |
| `realtime_pipeline_manager` | Active camera-bound realtime pipelines |
| `posthoc_pipeline_manager` | Offline calibration/mocap workers, `RecordingAccess` locks, and `TaskRegistry` |
| `sync_job_manager` | Video-import synchronization jobs (`skelly_synchronize`) |
| `streaming_outputs` | External live streaming output protocols (`StreamingOutputManager`) |
| `startup_status` | Realtime startup phase tracking and safe-boundary cancellation |

## Next pages

- [Backend architecture](/build/backend): pub/sub bus, CBOR WebSocket relay, calibration, triangulation, and Blender export
- [Follow one recording end to end](/build/pipeline): realtime and posthoc pipeline execution and SkellyTracker integration
- [Frontend architecture](/build/frontend): React shell, `@freemocap/client`, 18-slice Redux store, and CSS token system
- [Data contracts between components](/build/data-contracts)
