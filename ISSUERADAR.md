# IssueRadar

[Open IssueRadar](https://ali-hassan-ai.y2k8254.workers.dev/issueradar.html) · [TypeScript](radar.ts) · [Worker logic](radar.mjs) · [Browser tests](radar-e2e.mjs)

A maintainer can inspect a small, changing issue sample and decide which reports deserve a closer look. No GitHub token or write tool is involved.

## Architecture

```mermaid
flowchart TD
  UI[TypeScript dashboard] --> W[Cloudflare Worker]
  W -->|Read only| G[GitHub REST]
  UI -->|Shared quota exhausted| G
  G -->|Browser sample via UI| W
  G --> E[BGE embeddings]
  E --> R[Cosine ranking]
  R --> L[Granite tool request]
  L --> T[Retrieve issue context]
  T --> D[Model selects quote and action]
  D --> V[Validate against sources]
  V --> UI
  R -->|No valid model decision| UI
```

1. Fetch metadata and up to 30 recently updated entries per state. Exclude pull requests and keep 10 issues each. Read up to three comments on each of the first three open discussions with comments. Use up to five README paragraphs. Missing optional sources produce warnings. An empty sample does not establish an empty repository.
2. Embed titles and short excerpts with Workers AI BGE small English v1.5. Compare vectors in memory. If the two best issue matches are less than 0.06 apart, neither is suggested. Otherwise a nearest issue with cosine similarity of at least 0.84 is a possible duplicate. A score from 0.68 up to 0.84 with a gap of at least 0.06 over the runner-up produces a review-only lead. This gives no priority bonus and cannot authorize a compare recommendation. The thresholds are exploratory choices. Similar wording can mask different causes. Each row also retrieves the nearest closed issue and README passage, even if weak.
3. Score comments up to four points, add five for selected priority labels and two for a possible duplicate. These are review hints, not severity estimates. Pairs are deduplicated in the summary.
4. Granite 4.0 H Micro requests retrieve_evidence for one of three candidates. The tool reads only that issue and its retrieved context. A second generation selects a quoted excerpt and one permitted action. The service validates the issue ID, checks quote membership and renders fixed action wording. A valid quote can still be misleading. A maintainer must assess relevance. Public repository text is untrusted and may contain prompt injection. No model-generated URL is followed.
5. If the Worker receives a GitHub access or rate limit error, the browser tries the same public API without cookies or a token. It sends bounded excerpts back for analysis. The Worker reconstructs links and never caches these unverified samples. Both paths can be throttled. A tab may reuse its most recent successful analysis for two minutes without persistent storage. Reload to clear that local copy.
6. The Worker caches up to 16 reports per isolate for five minutes. No issue data goes into D1. GitHub throttling, missing README files and exhausted AI allowance can degrade results. Missing embeddings yield a clearly marked comments-only list. Missing or invalid generation leaves retrieval intact.

## Run locally

Use Node 24 and Python 3.12. Run from the repository root.

```sh
node compile.mjs
python3 build_release.py ../worker
node service.test.mjs
python3 evaluate.py
node local-server.mjs
```

Open http://localhost:8181/issueradar.html. The local server uses in-memory SQLite. For Docker use `docker build -t issueradar .` then `docker run --rm -p 127.0.0.1:8181:8181 issueradar`. Use a clean checkout. For optional local inference install Ollama, pull all-minilm and qwen2.5:3b, and run `OLLAMA_HOST=http://127.0.0.1:11434 node local-server.mjs`. Without a model the local server shows live metadata only. Local models differ from hosted inference and scores should not be compared directly.

Run `node radar-e2e.mjs` with Google Chrome, npm and network access. The existing Release checks and recovery workflow runs this through service.test.mjs, including strict TypeScript checks and axe. The dashboard test uses an explicit fixture. The separate GitHub smoke test reads a public repository and checks response structure. The Cloudflare production build validates main, both check runs and a recovery artifact. Its generated Wrangler config must retain DB and include an AI binding named AI. No credentials belong in the repository.

## Evaluation

Run `python3 evaluate.py` against [eval.json](eval.json). Each example lists the test kind, input and expected output. The local run passed 14 of 14 checks across URL parsing, hand-specified vectors and grounded action validation. These are deterministic regression checks, not a measured semantic accuracy rate. The vectors test the comparison logic only. Deterministic tests are separate from the public pair evaluation below. No independent user study has been run.

### Live retrieval checks

- [Frozen external pairs](https://ali-hassan-ai.y2k8254.workers.dev/api/radar/evaluation?set=holdout) use five CPython and three VS Code pairs whose duplicate links were explicitly recorded by contributors or GitHub closure relationships. The [dataset](issue-holdout.json) preserves both issue numbers and titles, grouped by repository. Withheld-target controls assume other targets are distinct; they are not independently labelled negative pairs. Run `python3 issue-holdout.py` for the lexical baseline (6/8 nearest). Compare actual model output separately. Do not tune on this sample or infer production accuracy.


- [Public pairs](https://ali-hassan-ai.y2k8254.workers.dev/api/radar/evaluation) ranks four linked VS Code reports and repeats the search without the linked target. The remaining titles are assumed unrelated.
- [Synthetic challenge](https://ali-hassan-ai.y2k8254.workers.dev/api/radar/evaluation?set=challenge) compares six original bug reports with a paraphrase and a different bug using similar words. Each query also runs without its paraphrase. Inspect the returned rows before interpreting the totals. A wrong flag when a match exists and a flag when no match exists are counted separately.
- Both use title embeddings. Scores less than 0.06 apart trigger abstention even above the 0.84 flag threshold. A weaker lead needs at least 0.68 and a 0.06 margin over the next candidate. It cannot change priority or enable a compare action. These small development sets cannot estimate real-world accuracy.

When a required GitHub read returns 429 or an explicit quota-related 403, that Worker instance pauses new upstream searches for 1–300 seconds. A cached public result can still be served. Browser-supplied samples remain uncached.

## Interview notes

- **Why no vector database?** A few dozen vectors fit in memory. A large repository would require pagination, change tracking and persistent indexing.
- **What makes this an agent?** The model chooses which evidence to retrieve via a structured function call. Application code controls the available arguments, sources and actions.
- **What can fail?** Similar issue templates can inflate similarity. English embeddings may miss multilingual matches. A sample may miss the original report. Quote validation catches fabricated excerpts but cannot establish intent.
- **What would I measure next?** Label real pairs with a maintainer, split by repository, then compare precision and recall at different thresholds against a lexical baseline.

## Release browser and integration checks
The release runner exercises Chrome, Playwright Firefox and Linux WebKit at mobile and desktop widths. Linux WebKit is useful engine coverage but is not physical Apple Safari. A disposable n8n Docker test imports the workflow with a random local-only credential, simulates a failed request and checks the local Worker queue after retry. No live inbox or paid service is involved. See release logs for actual results.
