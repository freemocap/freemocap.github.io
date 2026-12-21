---
title: QA methodology
type: explanation
sidebar_position: 11
provenance: human-checked
history:
  - date: "2026-12-21"
    against: "Documented FreeMoCap's Quality Assurance with Remediation (QA+R) framework alongside Google ACC, Whittaker Exploratory Testing Tours, Bach SFDIPOT, Axe/WCAG, and Vale checks used during the v2.0.0-alpha.26 stabilization pass."
draft: false
---

# QA methodology

FreeMoCap runs large stabilization passes using **Quality Assurance with Remediation (QA+R)** combined with standardized software testing methods. This page defines the terms, hierarchy, and test protocols used to find and fix defects systematically across the polyrepo workspace.

## Quality Assurance with Remediation (QA+R)

Our core pass format is a **QA+R run (Planck-scale, hierarchical)**:

- **QA+R (Quality Assurance with Remediation):** QA plus remediation at the same time. It is not QA alone (bug identification only), Fixit (backlog burndown only), or QAR (Quality Assurance Review).
- **Planck-scale:** Cut work into the smallest fundamental atomic slices and fix one root cause at a time with full verification before moving on.
- **Hierarchical:** Audit every level and prioritize strictly from foundation to surface. Map dependencies, downstream fallout, tech debt, and collisions before changing code.

### Hierarchy tiers (L0 to L5)

Lower tiers must be healthy before higher tiers can be trusted or changed safely:

- **L0: Tooling, build, and test signal hygiene** (test runners, style guards, Electron and Node setup, CI workflows)
- **L1: Core backend, pipelines, and domain contracts** (calibration, recording and Parquet storage, worker error propagation, tracker and forge boundaries)
- **L2: Transport, client state, and recovery contract** (CBOR WebSocket, Redux and context state, error dismissal persistence, reconnects, stable control labels)
- **L3: Frontend UI, styling, and visual components** (CSS tokens, raw hex literals, overlays, live viewport, playback UI, layout)
- **L4: Onboarding, guided tour, and live user workflow** (`WelcomeModal`, guided tour selectors and copy, 0-camera and multi-camera real-world flows)
- **L5: Documentation and repository hygiene** (`README.md`, `TESTING.md`, `CONTRIBUTING.md`, `freemocap-docs/`, and `docs.freemocap.org`)

## Standardized methodologies used

To avoid reinventing bug identification, a QA+R pass layers four industry-standard methodologies on top of FreeMoCap's [built-in automated test suites](/build/testing):

### 1. Google ACC risk matrix

From *How Google Tests Software* (Whittaker, Arbon, and Carollo). Map cross-cutting **Attributes** (such as offline capability, recoverability, synchronization, hardware tolerance, numerical validity, accessibility, and clean installation) against core **Components** (camera capture, calibration, realtime pipeline, posthoc processing, Parquet storage, transport, 3D viewport, playback, exports, onboarding, and packaging). Rank the resulting **Capabilities** by frequency times impact and probe the highest-risk cells first.

### 2. Whittaker Exploratory Testing Tours

From *Exploratory Software Testing* and *How Google Tests Software*. Run seven structured live sessions against the running desktop app with physical USB cameras:

- **Guidebook Tour:** Follow `README.md`, user docs, and the in-app guided tour step by step to catch UI and documentation drift.
- **Bad-Neighborhood Tour:** Hammer known defect clusters and verify sibling bugs in the same area.
- **Sabotage / Chaos Tour:** Kill the backend mid-stream, drop the WebSocket, switch camera backends mid-session, submit bad inputs, and double-click controls rapidly to test recovery.
- **FedEx Tour:** Follow a single multi-camera dataset from USB capture through shared memory, Parquet recording, posthoc processing, playback, and export.
- **Money / Landmark Tour:** Walk the primary happy path from fresh launch to calibrated recording, processing, playback, and export.
- **Boundary / Obsessive-Compulsive Tour:** Test extremes (0, 1, and 2+ cameras, min/max settings, spaces in paths, empty folders, rapid tab switching).
- **All-Nighter / Soak Tour:** Run sustained multi-camera live preview and realtime processing while monitoring FPS stability, memory growth, and console errors.

### 3. Bach SFDIPOT heuristic checklist

From James Bach's Heuristic Test Strategy Model ("San Francisco Depot"). Inside each ACC risk cell and tour, probe seven dimensions:

- **Structure:** Files, bundles, Electron main/renderer/preload boundaries, Python workers, shared memory, lock files.
- **Function:** Every button, toggle, modal, HTTP route, pipeline stage, and exporter.
- **Data:** Empty or zero-frame videos, NaN or infinite floats, spaces or non-ASCII paths, legacy vs v2 Parquet layouts, malformed TOML or JSON.
- **Interfaces:** HTTP REST, CBOR WebSocket, Electron IPC, and boundaries with SkellyCam, SkellyTracker, SkellyForge, and Blender.
- **Platform:** macOS Apple Silicon, Windows, Linux, current Node and Python versions, camera driver quirks, and GPU/CPU execution providers.
- **Operations:** Fresh install, upgrade over existing `~/freemocap_data`, multi-run recordings, contrast, and keyboard navigation.
- **Time:** Startup races, rapid clicks, mid-task cancellation, backend restart mid-stream, and long-run drift.

### 4. Automated accessibility, style, and prose checks

- **Axe / WCAG:** Automated color-contrast and accessibility checks via `@axe-core/playwright` (`npm run test:harness`).
- **UI style guard:** Automated checks for undefined CSS tokens, raw hex color literals, and case-sensitive icon paths (`npm run test:styles`).
- **Vale prose linting:** Enforces Google and FreeMoCap style rules across documentation, guided tour copy, and issue reports.

## Related pages

- [Testing](/build/testing)
- [Architecture overview](/build/architecture)
