
from pathlib import Path

import joblib
from sklearn.ensemble import IsolationForest


class AnomalyModel:
    def __init__(
        self,
        model_path: str,
        n_estimators: int = 100
    ):
        self.model_path = Path(model_path)

        self.model = IsolationForest(
            n_estimators=n_estimators,
            contamination="auto",
            random_state=42
        )

        self.is_trained = False

    def train(self, features):
        if len(features) < 10:
            raise ValueError(
                "At least 10 samples are required for training"
            )

        self.model.fit(features)
        self.is_trained = True

    def save(self):
        if not self.is_trained:
            raise RuntimeError(
                "Cannot save an untrained model"
            )

        self.model_path.parent.mkdir(
            parents=True,
            exist_ok=True
        )

        joblib.dump(
            self.model,
            self.model_path
        )

    def load(self):
        if not self.model_path.exists():
            raise FileNotFoundError(
                f"Model file not found: {self.model_path}"
            )

        self.model = joblib.load(
            self.model_path
        )

        self.is_trained = True

    def predict(self, features):
        if not self.is_trained:
            raise RuntimeError(
                "Model is not trained or loaded"
            )

        return self.model.predict(features)

    def score(self, features):
        if not self.is_trained:
            raise RuntimeError(
                "Model is not trained or loaded"
            )

        return self.model.decision_function(features)

    def score_samples(self, features):
        if not self.is_trained:
            raise RuntimeError(
                "Model is not trained or loaded"
            )

        return self.model.score_samples(features)
