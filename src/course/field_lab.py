"""An educational model service. Run locally with Python 3.12 after installing requirements.txt."""
import sqlite3
from contextlib import closing

import numpy as np
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field
from sklearn.datasets import load_iris
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# Four measurements in cm, always in the same order. The data ships with scikit-learn.
flowers = load_iris(as_frame=True)
columns = ["sepal_length", "sepal_width", "petal_length", "petal_width"]
features = flowers.data.set_axis(columns, axis=1)
assert not features.isna().any().any()
x, heldout, y, answers = train_test_split(
    features, flowers.target, test_size=0.2, random_state=42, stratify=flowers.target
)

# Inspect just the development set. A connection in memory is discarded on exit.
with closing(sqlite3.connect(":memory:")) as conn:
    x.assign(species=y).to_sql("flowers", conn, index=False)
    print(pd.read_sql_query("""
        SELECT species, COUNT(*) AS examples, AVG(petal_length) AS mean_length
        FROM flowers GROUP BY species ORDER BY species
    """, conn))

# Scaling lives INSIDE the pipeline. Cross-validation fits a fresh scaler on each fold.
def pipeline(c):
    return make_pipeline(StandardScaler(), LogisticRegression(C=c, max_iter=500))

scores = {}
for c in [0.1, 1.0, 10.0]:
    scores[c] = float(np.mean(cross_val_score(pipeline(c), x, y, cv=5)))
print("Development accuracy by inverse regularization strength", scores)
best = max(scores, key=scores.get)
model = pipeline(best).fit(x, y)
baseline = DummyClassifier(strategy="most_frequent").fit(x, y)
print("Held-out baseline", baseline.score(heldout, answers))
print(classification_report(answers, model.predict(heldout), target_names=flowers.target_names))

app = FastAPI(title="Flower classifier", version="1.0")

class Flower(BaseModel):
    sepal_length: float = Field(gt=0, le=20)
    sepal_width: float = Field(gt=0, le=20)
    petal_length: float = Field(gt=0, le=20)
    petal_width: float = Field(gt=0, le=20)

@app.post("/predict")
def predict(flower: Flower):
    row = pd.DataFrame([flower.model_dump()], columns=columns)
    scores = model.predict_proba(row)[0]
    label = int(model.classes_[np.argmax(scores)])
    return {"model": "iris-v1", "species": str(flowers.target_names[label]),
            "score": round(float(max(scores)), 4)}

if __name__ == "__main__":
    import uvicorn
    sample = Flower(sepal_length=5.1, sepal_width=3.5, petal_length=1.4, petal_width=0.2)
    print("Sample prediction", predict(sample))
    uvicorn.run(app, host="127.0.0.1", port=8765)
