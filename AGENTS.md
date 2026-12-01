# FreeMoCap Docs Hub — Agent Guidance

Follow the containing workspace's `AGENTS.md` for Git policy, code comments policy, and continuity/skills.

## Ownership

This repository builds the federated documentation hub at `docs.freemocap.org` (Docusaurus + `@freemocap/skellydocs` CSS tokens). It owns end-user documentation (`docs/`, versioned) and unversioned conceptual explanations (`concepts/`). Per-repo developer documentation belongs in each owning repository once it outgrows `README.md` + `AGENTS.md`, and is federated here at build time.

## Key invariants

- **`data/repos.yml` is the single source of truth** for the polyrepo map, repo directory, data contracts table, and external fetch list (`scripts/fetch-external-docs.mjs`). Edit `data/repos.yml` rather than hand-editing generated views.
- **No dead ends (`onBrokenLinks: 'throw'`):** Never downgrade `onBrokenLinks` or `onBrokenMarkdownLinks` to `'warn'`.
- **Keep `/concepts/` unversioned** (first-principles theory does not fork per app release).
- **Never delete `CNAME` or disable GitHub Pages:** GitHub Pages provides 301 redirects from `freemocap.github.io/*` to `docs.freemocap.org/*`.
- **Frontmatter provenance:** Every page declares `provenance` (`ai-generated` or `human-checked`) and a newest-first `history` list (`date`, `against`). Do not invent claims without a source; leave gaps as explicit stubs.
- **Screenshots:** Process captures via `npm run shot`; never commit raw originals.

## Commands

```bash
npm run fetch        # fetch federated sub-repo docs into gitignored external/
npm start            # local dev server
npm run build:local  # build without fetching
npm run typecheck
npm run lint:prose   # Vale prose lint (advisory)
```

See [README.md](README.md) and [docs/about/how-these-docs-are-written.md](docs/about/how-these-docs-are-written.md).
