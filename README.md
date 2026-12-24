# Applied AI portfolio
[Explore the live site](https://ali-hassan-ai.wolfdutch671.chatgpt.site/) · [Engineering journal](https://ali-hassan-ai.wolfdutch671.chatgpt.site/journal.html) · [Learning guide](https://ali-hassan-ai.wolfdutch671.chatgpt.site/guide.html)

| Project | Source | Test or limitation |
| --- | --- | --- |
| [Relay](https://ali-hassan-ai.wolfdutch671.chatgpt.site/relay/) | [Support routing](https://github.com/wolfraj671/relay) | Fictional policies and two development sets |
| [Ink](https://ali-hassan-ai.wolfdutch671.chatgpt.site/lab.html?ink) and [HELIOS](https://ali-hassan-ai.wolfdutch671.chatgpt.site/lab.html?helios) | [Neural Lab](https://github.com/wolfraj671/neural-lab) | Python and JS class agreement across 840 rows |
| [Atlas](https://ali-hassan-ai.wolfdutch671.chatgpt.site/research.html) | [Evidence review](https://github.com/wolfraj671/atlas-evidence) | Unit comparisons need human interpretation |
| [Castle](https://ali-hassan-ai.wolfdutch671.chatgpt.site/#castle) | [Callback handoff](castle.js) | Text simulation only. No live calls or booking |
| [FactoryMind](https://ali-hassan-ai.wolfdutch671.chatgpt.site/#factorymind) | [Nearest neighbours](factorymind.js) | 12 simulated reference points |
| [GroundTruth](https://ali-hassan-ai.wolfdutch671.chatgpt.site/#groundtruth) | [Claim checks](groundtruth.js) | Exact numbers in structured fields |

For a complete release including Relay, unpack [lab-source.zip](lab-source.zip) into an empty folder. Run the commands below there. The site uses static HTML, CSS and JavaScript. Python is used for model training and the optional Relay API.

# Ali Hassan | Applied AI experiments

AI-assisted learning project. Use Python 3.12 and Node 20 or later.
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
Ask about Ali retrieves profile notes. Job comparison checks a fixed skill vocabulary. Atlas accepts pasted excerpts and ranks matching terms. Both support an optional installed LanguageModel API on compatible browsers. Without it, local matching and numeric comparisons still work. No API credentials are required. The 3D motor in motor.js visualizes simulated signals independently of the neural classifier.

## Whole portfolio
Start at index.html via the local server. journal.html shows the before and after results for the additional Relay questions. The assistant uses local profile notes. The optional language model depends on the visitor's browser. The browser never requires a cloud API key.

## Regression checks
Install the packages listed in requirements.txt and relay/requirements.txt, then run python check.py with Node 22 or 24 available. The script validates internal HTML links, syntax, the exported neural model samples, both Relay reports and the local API suite. The main ZIP omits itself. The project prompt is portfolio-brief.md.
