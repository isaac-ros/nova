<p align="center">
  <img width="180" alt="Nova logo" src="https://github.com/user-attachments/assets/c060b2f9-7e9c-4d96-85a6-ca9940400e37" />
</p>

# Nova: Knowledge Galaxy System

> A local-first knowledge management system built on Obsidian, Git, and Claude Code.

Docs in English; rules, commands and vault content in Spanish (`language: es`).

**Nova runs in local mode.** The vault lives only on your machine: no remote, no cloud sync, no external services. Git is used only to keep history on disk, and Claude Code is blocked from `push`, `pull`, `fetch`, `remote`, `clone` and `gh` through `.claude/settings.json`. See `CLAUDE.md` §14.

> **Joining a vault that's already set up?** This README covers installation and system design. For day-to-day usage, see [INSTRUCCIONES.md](INSTRUCCIONES.md) (Spanish).

## TL;DR

Your knowledge is scattered: code in several repos, scripts in shared folders, decisions that live only in your head, outdated documentation nobody reads. Without a map, you repeat work or contradict something you already solved.

**Nova is your point of view on your work, kept as evidence-backed notes that your agents can use as context.** It starts personal: one person's verified knowledge. If several people later bring their knowledge together, each keeps their own point of view (one cluster, or `cumulo`, per person) without mixing who said what.

Architecture decisions get written down, documented queries prevent redoing what already exists, and whenever you ask Claude something, it answers with the knowledge accumulated in the vault instead of generic assumptions.

The vault is markdown files on disk, versioned with a local Git repository. Claude Code acts as the librarian: it classifies, enriches, connects, and maintains structured knowledge. A planned MCP server (the telescope, not built yet) will let Claude search the vault semantically without loading everything into context.

**The basic flow:**

1. Drop raw content into `inbox/`: a `.sql`, a `.py`, an architecture decision, meeting notes
2. Run `/nebula-process` and Claude turns it into a structured note with metadata, a summary, and links to related notes
3. Review pending stars with `/formacion`, then approve with `/aprobar` (changes `fase: formacion` to `fase: activa`). Approving does not commit: versioning is a separate step, requested in batches
4. The note lives in `stars/`, appears in the right constellations, and you, or Claude in any future conversation, can find it

**Got existing knowledge to migrate?** Run `/big-bang`: drop your content into `inbox/` in batches, Claude processes it in bulk under your supervision, and within a few hours your vault is populated.

Nova works **without the MCP server** from day one. Claude Code and the slash commands are enough to populate and navigate the vault. The MCP (semantic search) is planned for Phase 4 and is not built yet.

## Quick Start

1. **Clone this repository** as your vault, then remove the remote so the vault stays local: `git remote remove origin`
2. Open the folder in Obsidian
3. Edit `nova.config.yaml`: vault name, your point of view (`cumulos`, `mi-pov` by default) and, optionally, `seed_constellations`
4. Create your seed constellations in `constellations/` (copy `templates/constellation.md`)
5. Start dropping knowledge into `inbox/` and run `/nebula-process`

`.env.example` only applies to the planned MCP server. You don't need it today and no API key is required.

## The Space Metaphor

| Metaphor | What it is |
| --- | --- |
| **Star** | An atomic note: a single idea, query, decision, or concept |
| **Constellation** | A map of content (MOC) that groups stars by topic or perspective |
| **Cluster (cúmulo)** | The point of view (POV) a star belongs to: whose truth it holds. The default is `mi-pov` |
| **System** | A functional area or team (Data, Infrastructure, Operations...) |
| **Galaxy** | The entire vault, the complete universe of knowledge |
| **Nebula** | The inbox: raw content not yet processed |
| **Gravity** | Links between stars. More connections means more gravitational mass |
| **Dark Matter** | Implicit connections not yet explicitly created |
| **Wormhole** (on hold) | A cross-cluster link with a stated reason. Not created while the vault has a single cluster |
| **Star Dust** | The frontmatter: metadata that enables search and classification |

### Clusters and personal mode

`cumulo: mi-pov` is the default mode, meant for whoever will use Nova personally. Every star you write is your point of view. If several people later bring their knowledge together, each one uses their own cluster (their POV), and the differences between points of view are information, not errors.

## Navigation

**Don't start with the folders. Start with your constellation.**

Each constellation is a knowledge map from a specific perspective. Open `constellations/` and find the one that matches your area or project. From there you'll find links to all the relevant stars. Obsidian's backlinks panel shows which stars link to the one you are reading.

## Contributing Knowledge

### Fast route: nebula

1. Copy your query, script, idea, or document into `inbox/`
2. Run `/nebula-process` in Claude Code
3. Claude classifies, structures, and enriches the content
4. The star lands in `formacion`, already in its destination folder under `stars/`
5. You review it and approve with `/aprobar`: the star becomes `activa` without changing folders

### Direct route: create a star

1. Copy the template from `templates/[type].md`
2. Fill in the complete frontmatter
3. Write the content
4. Save it in the correct subfolder under `stars/`

### Sources, verification and history

* **Cite the source.** Every figure, rule, decision, object name and role carries its source in the text (file and line, dated meeting, commit or ADR). What has no source is written as "por confirmar" (to be confirmed), not as fact.
* **`verificado`.** A frontmatter date: the last time the content was checked against its source. An `activa` star that has not been verified within `VIGENCIA_DAYS` (90 by default) raises a validity alert.
* **`## Historial`.** When newer evidence changes a claim, the star keeps what it said, what it says now and the evidence, in this section. `/supernova` writes it.
* **Repo anchor.** `code`, `query` and `pipeline` stars do not copy the code. They store `repo`, `ruta` and `commit`, and document what the code does not say: the why, decisions, findings and how it is validated.
* **Computed backlinks.** You declare only the outgoing side (`dependencies` and wikilinks). Incoming links are computed: today Obsidian shows them, and the planned MCP index will too.

## Star Lifecycle

```
nebula → formacion → activa → muriendo
                                  │
                       (on hold: muerta, remanente)
```

| Phase | Location | What it means |
| --- | --- | --- |
| `nebula` | `inbox/` | Raw content, unprocessed |
| `formacion` | `stars/` | Processed by Claude, already in its destination folder, awaiting approval via `/aprobar`. Every new star starts here |
| `activa` | `stars/` | Current, verified knowledge |
| `muriendo` | `stars/` | Deprecated, treat with caution |
| `muerta` (on hold) | `archive/` | Archived, ranks very low in searches |
| `remanente` (on hold) | `archive/` | Merged into another star, redirects to the new one |

A star that loses validity is corrected with `/supernova`, which keeps its history, instead of being archived.

## Claude Code Commands

| Command | What it does |
| --- | --- |
| `/nebula-process` | Processes the inbox: classifies, enriches, normalizes terms with the glossary, and reports supernova candidates |
| `/formacion` | Read-only audit of stars in `formacion`: importance, grounding signals, and quality gate before approval |
| `/aprobar` | Approves a star (`formacion` to `activa`). Does not commit: versioning is done in batches when you ask |
| `/read-ai-sync` | Pulls new Read.ai meetings: archives the original in `archive/` and creates the `meeting` star (idempotent by `fuente_id`) |
| `/supernova` | Corrects an `activa` star when newer evidence contradicts it, and records the change in its `## Historial` |
| `/dark-matter` | Health check: orphans, duplicates, missing links, stale stars (anchored repo changed, newer evidence) and meetings that landed nowhere |
| `/auditoria-conocimiento` | Knowledge audit: classifies every claim by its evidence and adversarially verifies contradictions and obsolescence. Read-only |
| `/fusion` (on hold) | Merges duplicate or partial stars into one |
| `/big-bang` | Supervised bulk migration from external sources |

## Commit Convention

Commits are local only. Claude never runs `push`, `pull`, `fetch`, or any command that contacts a remote, and it commits only when you ask, in batches, after showing the exact list of files.

```
[star] description of the star created or modified
[constellation] which constellation was updated
[fix] correction of broken links or incorrect frontmatter
[fusion] result of a star merge
[big-bang] bulk ingestion from an external source
[audit] results of a knowledge audit
[rules] changes to rules, commands or templates
```

Commit messages explain **why** a change was made, not only what changed.

## Folder Structure

```
nova-vault/
├── CLAUDE.md              # System rules for Claude Code
├── INSTRUCCIONES.md       # Day-to-day usage guide (Spanish)
├── nova.config.yaml       # Vault configuration (edit on install)
├── glosario.md            # Transcription fixes and aliases (used by /nebula-process and /dark-matter)
├── .env.example           # Settings for the planned MCP server (Phase 4, not built yet)
├── inbox/                 # Nebula: drop raw content here
├── stars/
│   ├── conceptos/         # Business definitions and concepts
│   ├── decisiones/        # ADRs: decisions with context and rationale
│   ├── consultas/         # SQL, DAX queries
│   ├── codigo/            # Scripts, notebooks, functions
│   ├── endpoints/         # APIs consumed or exposed
│   ├── reuniones/         # Meeting minutes and notes
│   ├── proyectos/         # Active initiatives and projects
│   ├── personas/          # People directory
│   ├── sistemas/          # System documentation
│   ├── datos/             # Datasets, databases, tables, pipelines
│   ├── specs/             # Specifications and BRDs
│   ├── runbooks/          # Operational procedures
│   ├── documentos/        # Reference sources: procedures, forms, diagrams, job descriptions
│   └── registros/         # Changelogs and Claude conversations
├── constellations/        # Content maps: navigate from here
├── templates/             # Templates by star type
├── archive/               # Original sources (meeting transcripts) and archived stars
├── docs/decisiones/       # ADRs about Nova itself
├── .claude/               # Commands, hooks and the knowledge-audit workflow
└── mcp-server/            # Telescope: MCP server (planned, Phase 4, not built yet)
```

## Obsidian Configuration

* **Excluded files**: add `mcp-server` under Settings → Files & Links → Excluded files
* **Recommended plugins**: Dataview, Templater, Graph Analysis
* **Don't install sync plugins** (obsidian-git with a remote, Obsidian Sync, cloud clients). They would take the vault off your machine.

## Tech Stack

| Component | Tool |
| --- | --- |
| User interface | Obsidian |
| Version control | Local Git, no remote |
| Session status | `SessionStart` hook (`.claude/hooks/vault-status.sh`), read-only |
| Processing agent | Claude Code |
| System rules | CLAUDE.md |
| Reusable flows | Slash commands in `.claude/commands/` |
| Semantic search (planned, not built yet) | MCP server: SQLite + FTS5 + embeddings |

## Implementation Phases

* **Phase 1, Foundation** ✅ Vault ready with structure, templates, and commands
* **Phase 2, Claude Commands** ✅ Populate and maintain the vault without MCP
* **Phase 3, Big Bang** ✅ Migrate existing knowledge
* **Phase 4, The Telescope** (planned, not built yet) Local MCP server: search, link graph, computed backlinks, validity checks. Until then, Claude reads files directly and Obsidian shows backlinks
* **Phase 5, Expansion** (planned) Multiple points of view (clusters), converging personal POVs

## Lessons From Real Use

After about a year of daily use, a structural audit and a knowledge audit of a reference vault (303 knowledge stars, 2,838 claims) reshaped the rules. See [`docs/decisiones/adr-0001-reglas-por-uso-real.md`](docs/decisiones/adr-0001-reglas-por-uso-real.md).

* **Validity is the main risk, not assumptions.** 1 in 5 claims was obsolete or contradicted; only 4% were assumptions.
* **Copied code goes stale.** Code, SQL and pipeline stars drifted the most (13% to 17% obsolete). They now anchor to the repo (`repo`, `ruta`, `commit`) and document the why.
* **Cite the source.** 17% of claims had no source. Figures, rules, decisions and roles now carry one, or are written as "por confirmar".
* **Verify before correcting.** An adversarial verifier rejected 1 in 4 audit findings.
* **Drop rules nobody uses.** Star limits per constellation, mandatory `owner`, wormholes and `/fusion` were removed or put on hold; `cumulo` now means *whose point of view* a star holds.

---

*Nova is your verified point of view. Every star with a source makes the galaxy more trustworthy.*
