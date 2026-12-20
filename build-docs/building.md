---
title: Building and packaging
type: how-to
sidebar_position: 11
provenance: ai-generated
inFlux: "Building and packaging section for FreeMoCap core is a work in progress for version alpha. It's expected to stabilize by beta."
history:
  - date: "2026-12-19"
    against: "freemocap development/paul/qa (32b2bb96): updated release version examples to v2.0.0-alpha.26, documented macOS Intel x64 installer target alongside Apple Silicon arm64, added Node 22.12+ and @freemocap/client build notes, and aligned CI workflow details."
  - date: "2026-10-14"
    against: "freemocap main at v2.0.0-alpha.25 (75c8acc2): build-installers-pyinstaller.yml (release renaming, server zips, all CUDA builds to R2 since #880), freemocap.spec (FREEMOCAP_BUILD_VARIANT default cuda), test.yml (pull requests to main and development), skellytracker model_registry.py and mediapipe_model_manager.py cache dirs, 41 locale files, alpha.25 GitHub release assets. Updated version examples, installer naming and CUDA hosting; rest unchanged."
  - date: "2026-08-26"
    against: "freemocap.spec, freemocap/__init__.py, pyproject.toml ([tool.bumpver] and project scripts/extras), freemocap-ui/package.json, freemocap-ui/electron-builder.json, freemocap-ui/src/i18n/i18n.ts (locale count), and all four .github/workflows/*.yml trigger definitions in the v2.0.0-alpha.21 clone; runtime model cache paths checked in the skellytracker clone"
  - date: "2026-08-24"
    against: "FreeMoCap-docs/docs/development/building.mdx, cross-checked against FreeMoCap/__init__.py, the frontend's package.json, FreeMoCap.spec, and .github/workflows/ in the FreeMoCap clone (v2.0.0-alpha.21)"
draft: false
---

# Building and packaging

FreeMoCap ships to users as an Electron desktop app with a bundled, frozen
Python backend. The repository is also set up as an installable Python
package (its `pyproject.toml` defines a `freemocap` console script and
`cuda`/`cpu` extras for pip users), but the user-facing release artifacts
are these installers:

```
freemocap_<version>_<label>.<ext>   e.g. freemocap_2.0.0-alpha.26_windows-x64-cpu.exe
│   (NSIS .exe on Windows; .dmg and .zip on macOS Apple Silicon and Intel x64;
│    .AppImage and .deb on Linux)
├── FreeMoCap(.exe)     Electron launcher
└── resources/
    ├── app.asar        Electron + React frontend (dist/, dist-electron/)
    └── app.asar.unpacked/
        ├── freemocap_server/   PyInstaller onedir bundle: the
        │                       freemocap_server(.exe) launcher beside its
        │                       _internal/ tree of DLLs and data files
        └── freemocap-logo.png
```

Model weights are not in the installer. RTMPose and YOLOX ONNX models and
MediaPipe `.task` files are downloaded at first use and cached under the home
directory (`~/.cache/skellytracker/models` and
`~/.freemocap/skellytracker-models`, respectively).

## PyInstaller for the backend

The Python backend is frozen into a standalone executable via PyInstaller,
configured by `freemocap.spec` at the repo root:

```bash
pyinstaller freemocap.spec
```

The entry point is `freemocap/__main__.py`; the bundle carries OpenCV, SciPy,
pandas, MediaPipe, ONNX Runtime (both GPU and CPU execution providers), the
NVIDIA CUDA libraries it needs, and the other Skelly packages (SkellyCam,
SkellyTracker, SkellyForge) as real dependencies rather than expecting them
preinstalled. CUDA collection is gated on `FREEMOCAP_BUILD_VARIANT=cuda`
(the default); CPU-variant builds skip the NVIDIA packages entirely.
Development-only tooling (pytest, tkinter, IPython) and unused packages
(numba, scikit-learn, MediaPipe's own dev tools) are explicitly excluded to
keep the bundle smaller. Output is a onedir bundle named `freemocap_server`
(`freemocap_server.exe` on Windows, equivalent unsuffixed launchers on macOS
and Linux): a launcher executable beside an `_internal/` tree of DLLs and
data files, not a single self-contained file. The spec also adds
`run_blender_export.py` and the `freemocap_blender_addon` package source to
the bundle as loose data files, because Blender executes them with its own
Python interpreter, which cannot load them from PyInstaller's embedded
archive.

## Electron Builder for the frontend

The React frontend requires Node.js 22.12+ and is packaged with `electron-builder`
(`freemocap-ui/electron-builder.json`):

```bash
cd freemocap-ui

npm install       # installs dependencies and builds packages/freemocap-client
npm run dev       # development: Vite + Electron together
npm run build     # production build
npm run preview   # preview the production build
```

Running `npm install` also builds the local `@freemocap/client` package (`packages/freemocap-client`); `npm run dev`, `npm run build`, and `npm test` rebuild it automatically when its sources change.

Key packaged dependencies include React 19, Redux Toolkit, Three.js (via
`@react-three/fiber` and `@react-three/drei`), the Monaco editor, D3, and
i18next for the frontend's 41 locales.

## CI/CD

Build and deploy workflows live in `.github/workflows/`:

| Workflow | Purpose |
|---|---|
| `build-installers-pyinstaller.yml` | Builds the platform-specific installers (CPU and CUDA variants) on pushes to `development` and on `v*` tags, then assembles a draft GitHub Release on tag pushes. Release assets are renamed to `freemocap_<version>_<label>.<ext>`, with a matching `freemocap_server_*.zip` per platform. CUDA builds are too large for GitHub and are uploaded to Cloudflare R2 instead |
| `deploy-docs.yml` | Builds and deploys the repository's own docs site (`freemocap-docs/`) to GitHub Pages, not the FreeMoCap.github.io site this page belongs to |
| `test.yml` | backend tests and a frontend typecheck on pull requests to `main` and `development` |
| `test-bucket.yml` | Manual smoke test that uploads a file to the Cloudflare R2 release bucket |

## Versioning

Both halves report the same version, for example `v2.0.0-alpha.26` in
`freemocap/__init__.py` (backend) and `2.0.0-alpha.26` in
`freemocap-ui/package.json` (frontend). There is one canonical version
string, `current_version` under `[tool.bumpver]` in `pyproject.toml`, and a
bump (for example `uv run poe bump-alpha`) rewrites the Python and Electron version
strings together in a single commit and tag, so the two move in lockstep
across releases; they can only diverge if someone edits one of the files by
hand. `electron-updater` handles auto-updates for installed releases.

[← Architecture overview](/build/architecture)
