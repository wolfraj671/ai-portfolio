"""Evaluate the Relay router recipe on PolyAI's original BANKING77 splits.
Supply the directory containing the upstream train.csv and test.csv.
"""
import csv
import json
import sys
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.neighbors import KNeighborsClassifier


def read(name, count):
    with (Path(sys.argv[1]) / name).open(encoding="utf-8", newline="") as stream:
        rows = list(csv.DictReader(stream))
    assert len(rows) == count
    return [r["text"] for r in rows], [r["category"] for r in rows]


train, labels = read("train.csv", 10003)
assert len(set(labels)) == 77
tfidf = TfidfVectorizer(token_pattern=r"[a-z0-9]+", binary=True)
x = tfidf.fit_transform(train)
models = {
    "nearest": KNeighborsClassifier(n_neighbors=1, metric="cosine").fit(x, labels),
    "router": LogisticRegression(C=8, random_state=42, max_iter=500).fit(x, labels),
}
test, target = read("test.csv", 3080)
assert set(target) == set(labels)
normalize = lambda s: " ".join(s.lower().split())
seen = set(map(normalize, train))
novel = [i for i, t in enumerate(test) if normalize(t) not in seen]
result = {"test": len(test), "novel": len(novel)}
for name, model in models.items():
    out = model.predict(tfidf.transform(test))
    result[name] = dict(correct=int((out == target).sum()),
                        macro_f1=round(f1_score(target, out, average="macro"), 4),
                        novel_correct=sum(int(out[i] == target[i]) for i in novel))
print(json.dumps(result, indent=2))
