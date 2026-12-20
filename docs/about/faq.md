---
title: Frequently asked questions
type: explanation
provenance: ai-generated
history:
  - date: "2026-12-19"
    against: "Unified Discord invite URL to canonical https://discord.gg/SgdnzbHDTG."
  - date: "2026-10-14"
    against: "freemocap main at v2.0.0-alpha.25 (75c8acc2): realtime pipeline and tour text in en-english.json. Shortened the realtime answer to plain English; donation and Discord links checked live. Rest unchanged."
  - date: "2026-08-25"
    against: "polyrepo-clones/freemocap (v2.0.0-alpha.21): LICENSE (AGPLv3), README.md (Discord invite, realtime pipeline), freemocap/core/pipeline/realtime/ and api/http/realtime/realtime_router.py (realtime pipeline exists), core/pipeline/realtime/camera_node_config.py (single-person cap), freemocap-docs/docs/architecture/backend-pipeline-architecture.mdx; polyrepo-clones/skellytracker main (multi_person_tracker.py, detector registry); polyrepo-clones/skellyforge main (pipelines/dlc_pipeline.py)"
  - date: "2026-08-19"
    against: "v1 (ported, not yet re-checked against v2)"
---

<!-- vale Google.We = NO -->
<!-- vale Google.FirstPerson = NO -->
<!-- An FAQ page is the other genre (with privacy policies) where the
     rules this suppresses would fight the actual convention: questions
     posed as "Can I..." are how a reader would really ask them, and
     answers naturally speak as "we," the project team responding. -->

## How is FreeMoCap free?

FreeMoCap is completely free to use, but its also free in the sense of "freedom." You have the freedom to use FreeMoCap how you like, including copying, modifying, and redistributing the code. 

For more information on free software, see this article from the GNU Operating System, [What is Free Software?](https://www.gnu.org/philosophy/free-sw.en.html)

And this classic essay - [Why Open Source Misses the Point of Free Software](https://www.gnu.org/philosophy/open-source-misses-the-point.en.html)

FreeMoCap is funded through external grants, and donations from users like you. If you would like to donate to FreeMoCap,
please visit our [funding portal](https://fund.freemocap.org/).

## What license does FreeMoCap use?
FreeMoCap is licensed with the [GNU Affero General Public License (v3)](https://www.gnu.org/licenses/agpl-3.0.en.html), the most aggressively open source license available. 

If you wish to work with FreeMoCap in a way not supported by the AGPLv3, please reach out to us at `info` AT `freemocap` DOT `org`, and we can discuss alternative licensing options.

## How can I contribute to FreeMoCap?

We accept contributions of all kinds and sizes.

For contributions related to code or documentation, see our [contributing page](/build/contributing).

We also greatly appreciate anyone who helps answer questions on our [Discord](https://discord.gg/SgdnzbHDTG).

We also greatly appreciate financial contributions of any size, although the software is entirely free, now and permanently. You can donate directly or through other platforms on our [funding portal](https://fund.freemocap.org/).

## Does FreeMoCap work in realtime?

Yes. While your cameras are streaming, FreeMoCap can track and display a 3D skeleton live. For the most accurate data, it also processes each recording after it's made.

## Can FreeMoCap track multiple people at once?

Not yet. FreeMoCap currently only tracks one person at a time, but we are working on adding multi-person tracking capability.

## Can I track things that are not humans?

Not yet. FreeMoCap currently only tracks humans. We have done some proof-of-concept projects using [DeepLabCut](https://deeplabcut.org) and are currently working towards making this part of our standard pipeline.
<!-- vale Google.We = YES -->
<!-- vale Google.FirstPerson = YES -->
