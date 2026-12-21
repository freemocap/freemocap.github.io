---
title: Backend architecture
type: explanation
sidebar_position: 7
provenance: ai-generated
inFlux: "Backend architecture section for FreeMoCap core is a work in progress for version alpha. It's expected to stabilize by beta."
draft: false
history:
  - date: "2026-12-20"
    against: "freemocap paul/qa (v2.0.0-alpha.26): pubsub/pubsub_topics.py (10 topics), backend-websocket-server.mdx (CBOR self-describing messages, no ack gate, no schema handshake), core/tasks/calibration/ (Anipose sole solver; pyceres removed; charuco_board_ops NaN guard), blender-export.mdx (self-contained installed Blender package, Parquet routes). Rewritten and fixed garbled automated-pass text."
  - date: "2026-10-14"
    against: "freemocap main at v2.0.0-alpha.25 (75c8acc2): pubsub_abcs.py shutdown fix."
  - date: "2026-08-26"
    against: "Re-checked freemocap v2.0.0-alpha.21 tree directly."
---

<!-- vale Vale.Terms = NO -->
# Backend architecture
<!-- vale Vale.Terms = YES -->

[Architecture overview](/build/architecture) covers the FastAPI app and `FreemocapApplication`. This page covers the backend subsystems underneath: the per-pipeline pub/sub bus, the CBOR WebSocket relay, calibration, triangulation, and Blender export. For node execution flow, see [Follow one recording end to end](/build/pipeline).

## Pub/sub message bus (`freemocap/pubsub/`)

Each pipeline owns an isolated `PubSubTopicManager` and non-daemon `PubSubRelay` thread in the main process (never global, and never pickled into child processes; workers receive bare `multiprocessing.Queue` handles).

- Each topic owns one publication queue (default `maxsize=100`; `VideoNodeOutputTopic` is unbounded at `0`) and one subscription queue per subscriber.
- On `queue.Full`, the relay evicts the oldest message so slow subscribers read fresh data instead of stalling.
- Ten typed topics are defined in `pubsub_topics.py`: `ProcessFrameNumberTopic`, `PipelineConfigUpdateTopic`, `CalibrationUpdateResultTopic`, `CameraNodeOutputTopic`, `SkeletonInferenceResultTopic`, `VideoNodeOutputTopic`, `AggregationNodeOutputTopic`, `PipelineTimingTopic`, `CalibrationRecordingStateTopic`, and `SkeletonFitterResetTopic`.
- On shutdown, `drain()` flushes pending messages before stopping the relay, and queue teardown cancels feeder-thread joins so workers exit cleanly.

## WebSocket server (`/websocket/connect`)

Every server-to-client WebSocket message is a complete binary **CBOR** document carrying `kind` and `version` (currently `0`):

| Kind | Payload |
| --- | --- |
| `frame` | Self-describing frame with coordinate convention, cameras, ordered model definitions, model instances, tracker observations, image bytes, and optional diagnostics |
| `log` | Log record drained from the shared `skellylogs` queue |
| `framerate` | Backend/frontend camera-group timing report |
| `app_state` | Server PID, active camera groups, and realtime pipeline state |
| `progress` | `TaskRegistry` snapshot (task statuses, server identity, monotonic revision) |

Key transport properties (see [WebSocket API](/reference/websocket-api)):
- **No schema handshake:** each `frame` carries its own model definitions and convention so any client can decode from its first frame.
- **Newest-frame-wins preview:** the frame relay favors the latest available frame; slow consumers may miss preview frames. Client JSON feedback (`frameNumber`, `displayImageSizes`) provides display hints and diagnostics rather than an acknowledgment gate pacing the backend.
- **Independent task lifetime:** closing a WebSocket connection never cancels a running pipeline or posthoc task; cancellation is always an explicit HTTP command.

## Calibration (`core/tasks/calibration/`)

Calibration estimates per-camera pinhole intrinsics (`fx`, `fy`, `cx`, `cy`, radial/tangential distortion) and extrinsics (Rodrigues rotation, translation, world pose) from synchronized ChArUco board views detected by SkellyTracker.

- **Solver (`anipose_calibration/`):** Anipose bundle adjustment (in-repo adaptation of `aniposelib` using SciPy `least_squares`) is the sole calibration solver. `charuco_board/charuco_board_ops.py` filters non-finite corner rows before `cv2.solvePnP` and validates finite pose outputs.
- **Realtime (`CalibrationStateTracker`):** owned solely by `RealtimeAggregatorNode`. Optimistically loads the latest TOML on startup, polls for file updates roughly once per second, binds each live camera (`exact`, `index`, or `unmatched`), and runs cleanly in 2D-only mode when no matching calibration applies. Ten consecutive triangulation failures invalidate the active calibration.
- **Groundplane alignment (`groundplane_alignment.py`):** aligns `Z = 0` to the ChArUco board plane and disambiguates the up-vector toward the cameras (assuming cameras sit above the board looking down).
- **Serialization:** Anipose-compatible TOML copied into the recording folder.

## Triangulation (`core/tasks/triangulation/triangulator.py`)

`Triangulator` is a standalone vectorized Direct Linear Transform (DLT) solver with no runtime Anipose dependency. It precomputes camera matrices and distortion coefficients from `CalibrationResult`, undistorts 2D observations, triangulates 3D coordinates from 2+ views, and rejects high-reprojection-error outliers using a batched subset-ensemble SVD pass.

## Blender export

Triggered manually via `POST /freemocap/recordings/{recording_id}/exports` (or `/freemocap/blender/export`) or automatically after posthoc processing:

- Runs Blender in `--background` mode using a **self-contained FreeMoCap package installed inside that Blender runtime** (core never injects its own Python `sys.path` or downloads packages during export).
- Reads `<recording>_data.parquet` (`parquet_segments` or `parquet_constraints`) regardless of which tracker produced the mapped standard human model; legacy `.npy` routes remain supported.
- Verifies a non-empty `.blend` output before reporting success or optionally opening Blender. See [SkellyBlender](/skellyblender/).

[← Architecture overview](/build/architecture)
