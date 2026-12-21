---
title: Testing
type: how-to
provenance: human-checked
inFlux: "Testing section for FreeMoCap core is a work in progress for version alpha. It's expected to stabilize by beta."
history:
  - date: "2026-12-21"
    against: "Linked to the new QA methodology page (/build/qa-methodology) documenting Quality Assurance with Remediation (QA+R) and standardized testing methods."
  - date: "2026-12-19"
    against: "freemocap development/paul/qa (32b2bb96): updated testing guide for automated backend/frontend/dataset/hardware suites (poe lint, poe tc-check, poe test-calibration, poe test-contracts, npm test, test:styles, test:standard, test:harness, datasets, hardware_validation, benchmark-playback.mjs), updated button label to Open Mocap Processing, and updated Blender export coverage (parquet_segments works with RTMPose and MediaPipe, verified on macOS arm64 Blender 5.2.2)."
  - date: "2026-08-26"
    against: "freemocap v2.0.0-alpha.21: freemocap-ui/electron/main/services/menu-builder.ts and src/hooks/useMenuActions.ts (Data > Load Test Data action, freemocap_test_data recording name, 7x5/58mm board config), freemocap/tests/pipelines/conftest.py (test recording contents, canonical path, auto-download URL and cache), MocapPanel.tsx, BlenderSection.tsx and RecordingBrowser.tsx/ImportVideosModal.tsx (current button labels, posthoc stage toggles, MediaPipe-only Blender export)"
  - date: "2026-08-19"
    against: "v1 (ported, not yet re-checked against v2)"
---
# Testing steps for FreeMoCap
These steps are primarily made to test:
1. Starting a brand new recording from scratch and making sure it works
2. Reprocessing an existing recording and making sure it works
3. Running the pipeline from all the different stages to make sure that file loading and processing works as intended

## 1. Single camera recording
1. Record and process a single camera recording in full (including Blender export).
   - On `development`, Blender export reads `<recording-id>_data.parquet` (`parquet_segments`) and supports both RTMPose and MediaPipe recordings (verified on Windows and macOS Apple Silicon with Blender 5.2.2).

## 2. Sample/test data
1. In the desktop app, use `Data > Load Test Data` in the menu bar. This loads the `freemocap_test_data` recording (3 synchronized videos, 222 frames, filmed with a 7x5 ChArUco board with 58mm squares) and applies the matching board configuration, then processes it in full.
2. You can also prepare, process, and validate public reference datasets from the command line:

```bash
uv run --no-sync python -m freemocap.tools.datasets process test_data
uv run --no-sync python -m freemocap.tools.datasets validate test_data
uv run --no-sync python -m freemocap.tools.datasets.stage_matrix --dataset test_data
```

## 3. Record and run a multi-camera recording
1. Record a calibration.
2. Make a multi-camera recording.
3. Process the recording in full.

## 4. Load in an existing session
- Use this to test the pipeline from different stages and verify backward compatibility with earlier recordings.
1. Open the recording in the `Playback` tab and click `Open Mocap Processing`.
2. Check the recording path, calibration, and stage settings, then click `Process Mocap`.
3. Exercise stage restarts (`stage_matrix` or individual pipeline toggles) on an already-processed session.
4. Verify Blender export (`Process Recording with Blender`, or enable `Export to Blender after mocap processing` before running).

## 5. Import video
1. Import a set of videos via **Import Videos** in the **Playback** tab and process the recording in full.

## Automated suites (development)

Run backend checks from `repos/freemocap`:

```bash
uv run --no-sync poe lint
uv run --no-sync poe tc-check
uv run --no-sync poe test-calibration
uv run --no-sync poe test-contracts
```

Run frontend checks from `repos/freemocap/freemocap-ui`:

```bash
npm test
npm run test:styles
npm run test:standard
npm run test:harness
```

For live physical camera hardware checks and playback performance benchmarks, see `TESTING.md` at the root of the FreeMoCap repository (`freemocap.tools.hardware_validation` and `tools/benchmark-playback.mjs`).

For FreeMoCap's structured stabilization workflow (Quality Assurance with Remediation (QA+R), Google ACC, Whittaker Exploratory Testing Tours, and Bach SFDIPOT), see [QA methodology](/build/qa-methodology).
