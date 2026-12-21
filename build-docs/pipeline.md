---
title: Follow one recording end to end
type: explanation
sidebar_position: 4
provenance: ai-generated
inFlux: "Pipeline walkthrough section for FreeMoCap core is a work in progress for version alpha. It's expected to stabilize by beta."
draft: false
history:
  - date: "2026-12-20"
    against: "freemocap paul/qa (v2.0.0-alpha.26): core/pipeline/inference_service.py (shared InferenceService thread), core/pipeline/realtime/ (TemporalPipeline, reconstruct_skeleton, CharucoRecorderNode), core/pipeline/dataflow/application_pipeline.py + posthoc/mocap_pipeline.py (typed dataflow graph, saved-stage restarts, Parquet primary store, TaskRegistry, RecordingAccess), core/tracking/tracker_factory.py (RTMW, MediaPipe, ChArUco, DLC), backend-websocket-server.mdx (self-describing CBOR frames, no schema handshake). Rewritten and fixed garbled automated-pass text."
  - date: "2026-10-14"
    against: "freemocap main at v2.0.0-alpha.25 (75c8acc2): MediaPipe child stages."
  - date: "2026-08-26"
    against: "re-checked against freemocap source at v2.0.0-alpha.21."
draft: false
---

# Follow one recording end to end

FreeMoCap runs two complementary pipeline architectures backed by one shared `InferenceService` (`core/pipeline/inference_service.py`):
- **Realtime:** low-latency live preview from SkellyCam ring buffers (`CaptureGroup`), dropping stale frames when behind.
- **Posthoc:** full-frame offline calibration and motion capture from synchronized videos or saved Parquet stages.

All worker nodes extend `BaseNode` and share `PipelineIPC` (`core/pipeline/abcs/`), polling `ipc.should_continue` against the pipeline shutdown flag, `global_kill_flag`, and main-process heartbeat.

## Shared `InferenceService`

A single managed thread (`SharedInference`) owns SkellyTracker's `SharedSessionPool` and model/detector lifetimes. Both realtime and posthoc pipelines register `InferenceClient` handles:
- Each client keeps at most one in-flight request.
- Scheduling runs round-robin per mode; after 3 consecutive realtime turns, ready posthoc work gets a turn so offline jobs make steady progress alongside live streaming.

## Realtime pipeline (`core/pipeline/realtime/`)

```
CaptureGroup (SkellyCam shared memory ring buffers)
    │
    ├──► CameraNodes (one worker per camera: ChArUco on CPU; inline skeleton only if centralized=False)
    ├──► RealtimeSkeletonInferenceNode (default: batched multi-camera inference via InferenceService)
    ├──► CharucoRecorderNode (buffers live ChArUco frames during calibration capture)
    │
    ▼
RealtimeAggregatorNode
    │ 1. Merges per-camera + batched observations (requests frame N+1 optimistically)
    │ 2. Triangulates via Triangulator (CalibrationStateTracker hot-reloads TOML)
    │ 3. TemporalPipeline: One Euro smoothing + velocity-decay brief gap fill + velocity point gate
    │ 4. reconstruct_skeleton(): per-skeleton SkellyForge mapping, streaming scale fit, rigid segments + CoM/XCoM
    │
    ▼
WebSocket CBOR `frame` stream -> @freemocap/client -> React / Three.js
```

When `use_centralized_inference=True` (default on `RealtimePipelineConfig`), `RealtimeSkeletonInferenceNode` submits all cameras in a single batched `tracker.process_batch()` call and recovers from GPU `MemoryError` by rebuilding the session (up to 3 retries). Default `execution_provider` is `None` (auto-select: `trt -> cuda -> coreml -> cpu`).

## Posthoc pipelines (`core/pipeline/posthoc/` and `core/pipeline/dataflow/`)

`PosthocPipelineManager` coordinates offline jobs with `RecordingAccess` (prevents concurrent writes to the same recording folder) and `TaskRegistry` (retains task progress across WebSocket reconnects and exposes it over `GET /freemocap/tasks` and WebSocket `progress` snapshots).

### Posthoc mocap (`MocapPipeline` + typed dataflow graph)

`core/pipeline/dataflow/application_pipeline.py` executes the staged mocap graph for either fresh videos or saved-stage restarts:
1. **2D tracking** (SkellyTracker preset via `InferenceService`)
2. **Triangulation and coordinate alignment** (`Automatic`, `Use calibration`, or `Align to person`, plus optional custom transform)
3. **Gap filling and filtering** (`skellyforge.core.trajectories.fill_trajectory_gaps`, bounded 100 ms interior bridge without interpolating across blank frames)
4. **Person scale fitting** (from measured, non-interpolated support)
5. **Skeleton reconstruction and biomechanics** (SkellyForge rigid segments, joint kinematics, CoM/XCoM)
6. **Optional connected skeleton fit and exports** (`channels`, `tall_csv`, or `blender`)

Primary outputs are saved to `<recording>_data.parquet` in the recording root, allowing downstream stage restarts without re-running 2D tracking. See [SkeletonModels and output arrays](/reference/data-arrays).

### Posthoc calibration (`CalibrationPipeline`)

Runs per-video ChArUco detection (`VideoNode`, guarding against 0-frame or unreadable-codec videos) and passes collected observations to `posthoc_calibration_task.py` for Anipose bundle adjustment and groundplane alignment.

## SkellyTracker integration (`core/tracking/tracker_factory.py`)

FreeMoCap delegates 2D detection to SkellyTracker through `tracker_factory.py`, serialized by an in-process ONNX build lock alongside SkellyTracker's cross-process `FileLock` on model cache downloads:

- `tracker_config_for_settings()` translates app settings (`rtmpose` / RTMW, `mediapipe`, `dlc`) into a `TrackerConfig`.
- `tracker_session_requests()` declares required `SessionRequest`s for `InferenceService` (validating that DeepLabCut uses an explicit `cpu` or `cuda` FP32 provider).
- `build_configured_tracker()`, `build_charuco_tracker()`, `build_skeleton_onnx_session()`, `build_skeleton_tracker()`, and `build_mediapipe_tracker()` construct owned sessions and trackers with rollback on error.

## Self-describing model metadata on the wire

Live WebSocket `frame` messages are self-describing CBOR documents carrying the active coordinate convention, camera poses, ordered `ModelDefinition`s, model instances, and observations. No separate connect-time schema handshake is required; any newly connected client can render keypoints and skeleton topology from its first frame. See [keypoint names and indices by model](/reference/skeleton-models).

[← Architecture overview](/build/architecture)
