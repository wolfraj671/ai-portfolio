"""Fit the topic router on training phrases only. Export for offline inference."""
import json, subprocess
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

topics = json.loads(subprocess.check_output(
    ["node", "-p", "JSON.stringify(require('./data.js').KB)"]))
X, y = [], []
for key, (_, _, phrases) in topics.items():
    for phrase in phrases.split("|"):
        X.append(phrase)
        y.append(key)
vectorizer = TfidfVectorizer(token_pattern=r"[a-z0-9]+", binary=True)
classifier = LogisticRegression(C=8, random_state=42, max_iter=500)
classifier.fit(vectorizer.fit_transform(X), y)
artifact = dict(classes=classifier.classes_.tolist(),
                words=vectorizer.get_feature_names_out().tolist(),
                idf=vectorizer.idf_.round(8).tolist(),
                weights=classifier.coef_.round(8).tolist(),
                bias=classifier.intercept_.round(8).tolist())
Path("router.js").write_text("const router="+json.dumps(artifact)+";\nif(typeof module!=='undefined')module.exports=router\n")
print("Training phrases:",len(X))
