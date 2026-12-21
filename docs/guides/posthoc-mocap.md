---
title: Process a recording after the fact
type: how-to
sidebar_position: 12
provenance: ai-generated
draft: false
history:
  - date: "2026-12-20"
    against: "freemocap paul/qa (v2.0.0-alpha.26): added saved-stage reprocessing note and zero-frame/codec troubleshooting (#942)."
  - date: "2026-10-14"
    against: "freemocap main at v2.0.0-alpha.25 (75c8acc2): ImportVideosModal.tsx (Choose Video Files, Recording name, Synchronize videos on import with Audio or Brightness flash, ffmpeg requirement), check_ffmpeg.py (ffmpeg found on PATH, not bundled), ProcessMocapPanel.tsx and mocap-setup-modal.tsx (Continue to Mocap Setup, Processing Directory, Calibration, Detector, Blender, Post Processing, Process Mocap), mocap-processing-directory.tsx (re-check button), recording_framerate.py (imported videos lack timestamps). Rewritten; fixed garbled text from an earlier automated style pass; the old calibration-folder bug note dropped because calibration import now picks video files."
  - date: "2026-08-25"
    against: "freemocap v2.0.0-alpha.21 working tree: freemocap-ui mocap-setup-modal.tsx, mocap-processing-directory.tsx, calibration-module.tsx, mocap-detector-settings.tsx, mocap-blender-settings.tsx, mocap-triangulation-settings.tsx, mocap-postprocess-settings.tsx, ProcessMocapPanel.tsx, SidePanelContent.tsx, useMocap.ts, store/slices/mocap, freemocap api/http/mocap/mocap_router.py, core/tasks/mocap/mocap_task_config.py, posthoc_mocap_task.py, skeleton_from_mediapipe_observations.py, calibration_paths.py, core/pipeline/posthoc/video_node.py, video_group_helper.py"
  - date: "2026-08-21"
    against: "freemocap-docs guides/posthoc-mocap.mdx (v2.0.0-alpha.21, human-authored source, not yet re-checked against the running app)"
---

import sync_options from './img/sync-options.webp';
import import_videos from './img/import-videos.webp';
import mocap_setup_directory from './img/mocap-setup-directory.webp';

# Process a recording after the fact

You can run motion capture on videos you already have, either a FreeMoCap recording you want to
process again, or videos from your own cameras.

## Bring in your own videos

1. Open the **Playback** tab and click **Import Videos**.
2. Click **Choose Video Files** and select one video per camera.
3. Give the recording a name.
4. If the videos weren't recorded in sync, FreeMoCap says the frame counts differ. Turn on
   **Synchronize videos on import** and choose how to line them up:
   - **Audio**, if all the videos recorded the same sound.
   - **Brightness flash**, if you flashed a light that every camera saw.
5. Click **Import**.

<Screenshot src={import_videos} width={480} alt="The Import Videos dialog with three video files chosen, a recording name box, and a Synchronize videos on import checkbox" caption="The Import Videos dialog with one video per camera chosen." version="2.0.0-alpha.25" />

Synchronizing needs [FFmpeg](https://ffmpeg.org/download.html). If FreeMoCap says FFmpeg is missing,
install it and restart FreeMoCap.

<Screenshot src={sync_options} width={480} alt="The Import Videos dialog with Synchronize videos on import ticked, showing the Audio and Brightness flash choices" caption="Ticking the synchronize option reveals the Audio and Brightness flash choices." version="2.0.0-alpha.25" />

## Process the recording

1. In the **Playback** tab, select the recording. Then click **Continue to Mocap Setup**.
2. Under **Processing Directory**, check that the recording's folder is selected. If
   **Process Mocap** stays greyed out, click the re-check button next to the folder.
3. Under **Calibration**, choose the calibration that matches the cameras used. It must come from
   the same cameras, in the same positions. You can use an existing calibration file, import one,
   or calibrate from calibration videos. A single-camera recording doesn't need one.
4. Under **Detector**, choose a tracker. See [choose a tracking model](/tutorials/choose-a-tracker).
5. Under **Blender**, choose whether to make a Blender scene. See
   [open your recording in Blender](/tutorials/blender).
6. Click **Process Mocap** and keep FreeMoCap open until it finishes.

<Screenshot src={mocap_setup_directory} width={520} alt="The Mocap setup dialog open on Processing Directory, with a list of sections on the left (Processing Directory, Calibration, Detector, 3D Triangulation, Post Processing, Blender) and Cancel and Process Mocap buttons at the bottom" caption="The Mocap setup dialog. Process Mocap is at the bottom right." version="2.0.0-alpha.25" />

For imported videos, also set the **Sampling Rate** under **Post Processing** to your videos' frame
rate. See [filter and fill your data](/tutorials/post-processing).

Results are saved in the recording's folder (`<recording>_data.parquet` plus any requested exports). See
[find and read your output](/tutorials/find-your-data).

You can also reprocess a completed recording starting from a later stage (such as triangulation, filtering, scale fitting, or skeleton reconstruction) under **Processing stages** without re-running 2D tracking. Choose a new run slot or back up the folder before overwriting a run you want to keep.

## Troubleshooting

- **"Frame counts differ":** the videos aren't in sync, or a video from another session is in the
  folder. Remove stray videos, or synchronize on import.
- **Zero frames decoded or unreadable video codec:** some hardware-encoded formats (such as AV1 on systems without a matching decoder) cannot be read by OpenCV. Transcode the input videos to H.264 `.mp4` and import again.
- **Calibration or camera error:** the calibration was made with different cameras. Use one made
  with the same cameras.
- **The 3D skeleton looks distorted:** check the annotated videos. If the 2D tracking looks right
  but the 3D doesn't, a camera probably moved after calibration. Calibrate again and reprocess.
- **Processing stops:** [report a bug](/guides/report-a-bug) and include your log file from
  `skellylogs_data/logs` in your home folder.

## Next steps

- [Find and read your output](/tutorials/find-your-data)
- [Get a calibration you can trust](/tutorials/better-calibration)
