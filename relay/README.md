# Relay · support evidence lab

This AI-assisted portfolio demo uses fictional help-center records. Open index.html directly to run it offline. data.js contains the training phrases and policies. router.js is the exported model. engine.js shares one inference path between the browser and the API. Read BUILD.md for the brief.

## Run locally

Use Python 3.12 and Node 22 or 24. From this directory in a fresh virtual environment run

    python -m pip install -r requirements.txt
    python -m unittest -v
    node eval.js
    python -m uvicorn api:app --host 127.0.0.1 --port 8000

Visit http://127.0.0.1:8000/docs and try POST /answer with

    {"question":"How long is the free trial on Pro?","plan":"Pro","extra":""}

Add a conflicting record with extra set to "Pro | trial | 21 | active | Release bulletin". Values are nonnegative integers. Topic units are fixed by KB. Line order breaks ties.

Optional retraining uses scikit-learn 1.8.0 and numpy 2.3.5. Run python train.py then node eval.js. Compare the output with report.js in a clean checkout. Change the thresholds only on a development split. The provided labels have been seen during development. Make a separate blind set before making generalization claims.

## Container and CI

    docker build -t relay .
    docker run --rm -p 127.0.0.1:8000:8000 relay

The workflow assumes this folder is the root of a repository. The Python service starts a Node subprocess per request to avoid duplicating inference code. This has startup overhead and is intended for local reproduction. Do not expose it directly as a production service. The hosted demo uses only static assets.

## Limitations

This is constrained template generation with typed records. It cannot read arbitrary files or guarantee a correct answer. Numeric claims are only as trustworthy as the records. The review rules are English heuristics. Neither model scores nor development results measure user impact.

## Second evaluation
Run node challenge.js to regenerate challenge-report.js. The first-pass decisions are stored in initial.json. To reproduce them, use the v4 engine snapshot in engine-v4.txt in place of engine.js in a separate copy. Do not use --freeze unless intentionally starting a new study. Questions were written for the project, without a third-party evaluator. The current rules have seen these questions, so the second pass measures regression coverage, not unseen accuracy.

The standalone archive includes local presentation assets. Portfolio navigation, the journal and the exercise guide link to Ali’s public site. The embedded inference engine works offline.

## Document search and server comparison

Run node --test search.test.js to test the in-tab topic-vector search. TXT and Markdown input remains local. The optional server comparison requires the portfolio Worker available at https://github.com/wolfraj671/ai-portfolio. For an isolated clone use the local Check evidence button. The FastAPI adapter remains a separate development tool.
