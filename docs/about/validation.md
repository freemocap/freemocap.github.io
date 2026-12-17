---
title: Validation
type: reference
provenance: human-checked
history:
  - date: "2026-12-17"
    against: "Migrated full Validation and Publications content from freemocap.org (httpdocs/dist/about-us.html and httpdocs/dist/freemocap-publications.bib) and added dissertation video link (https://youtu.be/qCC9H3csFxk)."
draft: false
---

# Validation

Marker-based motion capture is widely considered the gold standard for measuring human movement, but it is expensive and mostly confined to specialized labs. Aaron Cherian's dissertation tested FreeMoCap against a marker-based system during treadmill walking, a balance task, and prosthetic gait, and compared several pose trackers. FreeMoCap's joint angles and gait timing agreed strongly with the marker-based measurements.

<Video
  src="/img/validation/jon-running.mp4"
  caption="Treadmill running captured with FreeMoCap."
/>

- Watch the [dissertation presentation video](https://youtu.be/qCC9H3csFxk) on YouTube.
- Read [Accuracy, validity, and limits](/concepts/accuracy-and-limits) for a detailed breakdown of the gait, balance, and prosthetic alignment results, backend comparisons, and known limitations.
- Explore the [`freemocap_validation` repository](https://github.com/aaroncherian/freemocap_validation) (Aaron Cherian, GitHub) for validation code and data.
- <a href="/freemocap-publications.bib" download="freemocap-publications.bib">Download all publications as BibTeX (.bib)</a> or see [Cite FreeMoCap](/guides/cite-freemocap).

## Validation studies

### Featured dissertation

- **[Open-source development and validation of a low-cost markerless system for quantitative motion analysis](https://repository.library.northeastern.edu/files/neu:ms425z58z)**  
  Aaron T. Cherian · PhD dissertation · Northeastern University · 2026  
  *Tags: Thesis, Gait, Balance, Prosthetics*  
  Compares FreeMoCap with a marker-based system in treadmill gait, a balance task, and prosthetic gait, and compares several pose trackers. See also the [dissertation presentation video](https://youtu.be/qCC9H3csFxk).

### Independent validation studies

- **[Validation of free-to-use, markerless motion capture for field based measurements of sagittal plane kinematics](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5089509)**  
  Minogue et al. · SSRN preprint · 2025  
  *Tags: Preprint, Biomechanics*
- **[A low-cost markerless motion capture system to automate functional gait assessment: Feasibility study](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0346606)**  
  Darici, Cabak & Wong · PLOS ONE · 2026  
  *Tags: Journal, Gait, Clinical*

## Documentation and data

- **[Accuracy, validity, and limits](/concepts/accuracy-and-limits)** — In-depth explanation of the validation findings, tracker trade-offs, and known limitations.
- **[`freemocap_validation` repository](https://github.com/aaroncherian/freemocap_validation)** — Aaron Cherian's validation analysis code and datasets on GitHub.
- **[Dissertation presentation video](https://youtu.be/qCC9H3csFxk)** — YouTube overview of the FreeMoCap validation dissertation.

## Research using FreeMoCap

- **[Catching small balls with a power grip and large balls with a precision grip: distinct roles for the reach and grasp](https://link.springer.com/article/10.1007/s00221-025-07223-4)**  
  Mazrouei et al. · Experimental Brain Research · 2026  
  *Tags: Journal, Neuroscience*
- **[MULTICOLLAB: A multimodal corpus of dialogues for analyzing collaboration and frustration in language](https://aclanthology.org/2024.lrec-main.1023/)**  
  Peechatt, Alm & Bailey · LREC-COLING 2024  
  *Tags: Conference, Language*
- **[MULTICOLLAB-ASL: Towards affective computing for the Deaf community](https://doi.org/10.1145/3663548.3688500)**  
  Orr, Peechatt & Alm · ASSETS '24 · 2024  
  *Tags: Conference, Language*
- **[Evaluating idle animation believability: a user perspective](https://arxiv.org/abs/2509.05023)**  
  Atxa Landa et al. · arXiv preprint · 2025  
  *Tags: Preprint, Animation*
- **[AI empowering character design: Intelligent solutions to bridge communication gaps](https://doi.org/10.7236/IJIBC.2025.17.1.110)**  
  Tang & Kim · International Journal of Internet, Broadcasting and Communication · 2025  
  *Tags: Journal, Design, Animation*

## Other mentions of FreeMoCap

- [DGS-Fabeln-1: A multi-angle parallel corpus of fairy tales between German Sign Language and German text](https://aclanthology.org/2024.lrec-main.434/) · Nunnari et al. · LREC-COLING 2024
- [Motion-BIDS: an extension to the brain imaging data structure to organize motion data for reproducible research](https://www.nature.com/articles/s41597-024-03559-8) · Jeung et al. · Scientific Data · 2024
- [Human grasping behavior analysis in human-robot collaboration based on markerless motion capture](https://doi.org/10.1109/CASE59546.2024.10711516) · Xiang et al. · CASE · 2024
- [Modern video-based gait and balance analysis](https://www.sciencedirect.com/science/article/pii/B9780443214844000090) · Stenum, Yang & Roemmich · Gait, Balance, and Mobility Analysis · 2025
- [Digital twin systems for musculoskeletal applications: A current concepts review](https://doi.org/10.1002/ksa.12627) · Diniz et al. · Knee Surgery, Sports Traumatology, Arthroscopy · 2025

## Cite FreeMoCap

**APA:**

> Matthis, J. S., Queen, P., Cherian, A., Wirth, T., & Idehen, E. (2026). *FreeMoCap: A free, open source markerless motion capture system* [Computer software]. Zenodo. [https://doi.org/10.5281/zenodo.7233713](https://doi.org/10.5281/zenodo.7233713)

**BibTeX:**

```bibtex
@misc{matthis_freemocap,
  author       = {Matthis, Jonathan Samir and Queen, Philip and Cherian, Aaron and Wirth, Trent and Idehen, Endurance},
  title        = {{FreeMoCap}: A free, open source markerless motion capture system},
  howpublished = {Zenodo},
  note         = {Computer software},
  year         = {2026},
  doi          = {10.5281/zenodo.7233713},
  url          = {https://doi.org/10.5281/zenodo.7233713}
}
```

For version-specific citation details, see [Cite FreeMoCap](/guides/cite-freemocap) or <a href="/freemocap-publications.bib" download="freemocap-publications.bib">download the full `.bib` file</a>.
