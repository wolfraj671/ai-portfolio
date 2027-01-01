# Ali Hassan | Applied AI and automation

[Portfolio](https://ali-hassan-ai.y2k8254.workers.dev/) · [IssueRadar demo](https://ali-hassan-ai.y2k8254.workers.dev/issueradar.html) · [Architecture, evaluation and setup](ISSUERADAR.md)

Featured projects cover GitHub triage, support automation and energy data. Supporting demos cover document retrieval, synthetic motor faults and handwritten digits.

## Neural network demos

Use Python 3.12 and Node 22 or 24.
In this folder run these commands individually.

    python -m venv .venv
    source .venv/bin/activate
    python -m pip install -r requirements.txt
    python train.py
    node verify.js
    python -m http.server 8000 --bind 127.0.0.1

On Windows activate with .venv\Scripts\activate. Open http://localhost:8000/lab.html?ink or http://localhost:8000/lab.html?helios. The included models work without Python training. The portfolio navigation links point back to the hosted site's other pages when deployed. For local use start at index.html.

Data flows from train.py to models.js to inference.js and bench.js. Training fits a dense ReLU layer and a softmax output. The browser runs both layers without sending drawings anywhere. verify.js compares one sample per class and all misclassified examples with Python predictions.

Digit images adapted from E. Alpaydin and C. Kaynak, UCI Optical Recognition of Handwritten Digits, https://doi.org/10.24432/C50P49 under https://creativecommons.org/licenses/by/4.0/ via sklearn.load_digits. The sklearn subset was split again, so the score is not a published UCI benchmark. Motor readings are synthetic. Neither model is for operational use.

Try the exercises in guide.html. The downloaded copy omits the download archive itself.

## Recruiter and evidence tools
Ask about Ali retrieves profile notes. Job comparison checks a fixed skill vocabulary. The assistant supports an optional installed LanguageModel API on compatible browsers. Without it, local matching still work. No API credentials are required. The 3D motor in motor.js visualizes simulated signals independently of the neural classifier.

## Whole portfolio
Start at index.html via the local server. journal.html shows the before and after results for the additional Relay questions. The assistant uses local profile notes. The optional profile language model depends on the visitor's browser. The browser never requires a cloud API key.

## Regression checks
Install the packages listed in requirements.txt and relay/requirements.txt, then run python check.py with Node 22 or 24 available. The script validates internal HTML links, syntax, the exported neural model samples, both Relay reports and the local API suite. The main ZIP omits itself. The project prompt is portfolio-brief.md.

## Release and evaluation

The portfolio repository is the source of truth. Run python build_release.py ../worker from the directory with index.html to regenerate the two download archives and Worker module. Deploy the generated index.js as an ES module with a DB binding and apply 0000_totals.sql first. Apply 0001_inbox.sql for the separate FlowPilot review queue. GET /api/health is a read-only probe. POST /api/answer expects a JSON question and plan. POST /api/feedback accepts a vote of helpful, unclear or wrong. Counts represent requests and may include repeats.

Reproduce the separate BANKING77 comparison with Python 3.12 and the packages in requirements.txt. Clone https://github.com/PolyAI-LDN/task-specific-datasets at 57ec275d8078af65b7731c2a98be812d844a6d6b and run python benchmark.py /path/to/banking_data. See studies.html for results and limitations. Dataset by PolyAI, Casanueva et al., Efficient Intent Detection with Dual Sentence Encoders (2020), https://arxiv.org/abs/2003.04807, CC BY 4.0. No banking records are distributed here.

## Interactive systems

- [Relay Intelligence](https://ali-hassan-ai.y2k8254.workers.dev/intelligence.html) indexes selectable PDFs, plain text and CORS-enabled pages in the browser. Eight learned topic scores complement lexical overlap. The optional Prompt API runs only when installed. Citation checks are heuristic. Try two Pro trial values, then a question about Tokyo.
- [FlowPilot](https://ali-hassan-ai.y2k8254.workers.dev/flowpilot.html) exposes POST /api/flow with X-Flow-Key and JSON. Use a random 64-character hex workspace key. Submit action receive with event, question and plan, then list, approved or rejected with the same event. Try a simulated outage and replay. No outbound delivery. Import flowpilot-n8n.json and configure your own HTTP Header Auth to exercise the webhook.
- [GridPulse](https://ali-hassan-ai.y2k8254.workers.dev/gridpulse.html) displays German wholesale prices, wind and solar generation when available and five regional forecasts. Grid data lives on the grid-data branch. Historical examples remain labelled when feeds fail. The outlook blends yesterday’s corresponding price and the last completed price, falling back to the latter. Error is measured across complete rolling six-hour windows. Data from aWATTar, SMARD (Bundesnetzagentur), Energy-Charts (Fraunhofer ISE) and Open-Meteo. Source attribution on dashboard.

Run python build_release.py ../worker and node service.test.mjs with Node 24. Both SQL files are required for new D1 installations. Static preview alone cannot serve the queue.

## Development notes

AI assistance was used to design, implement, document and test these portfolio projects. They are independent demonstrations. The experience section describes work for employers separately.

### Reproducing the checks
With Node 24, run `python build_release.py ../worker` then `node --test service.test.mjs`.
The deployed answer and workflow endpoints add conservative trial-intent checks to the original Relay engine. Its historical lab is unchanged. The first 12 trial cases were labelled by Claude before testing. Four original routing decisions matched. After debugging all 12 match. The next 16 author-written cases informed revisions too. Neither set measures general accuracy. Every draft stays pending. Replaying a key with a different proposed draft returns 409. Same-result requests cannot be distinguished without retaining more data.

GridPulse uses only earlier completed observations. In the stored 126 overlapping six-hour windows, MAE in EUR/MWh was 23.95 for the former recursive mean, 22.52 for persistence and 21.51 for the blend. In a separate grid-data snapshot fcbfe2d through December 31 UTC, 141 windows gave 30.12, 27.80 and 24.53 respectively. These are small historical comparisons, not evidence of trading performance.

[IssueRadar title retrieval check](https://ali-hassan-ai.y2k8254.workers.dev/api/radar/evaluation) reports nearest matches separately from threshold flags. Four public issue pairs from microsoft/vscode were linked by duplicate comments. The same four queries are also tested with their linked targets removed. These controls assume the remaining titles are unrelated. Inspect the issue numbers and separate manual review counts in the response. This sample cannot establish population precision.
