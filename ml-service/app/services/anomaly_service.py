from app.services.feature_service import samples_to_matrix
from app.models.anomaly_model import AnomalyModel


class AnomalyService:
    def __init__(self, model_path: str):
        self.model = AnomalyModel(
            model_path=model_path
        )

        self.model_loaded = False

        if self.model.model_path.exists():
            self.model.load()
            self.model_loaded = True

    def train(self, samples):
        features = samples_to_matrix(
            samples
        )

        self.model.train(
            features
        )

        self.model.save()

        self.model_loaded = True

        return {
            "samples": len(samples),
            "features": 4,
            "model_saved": True
        }

    def analyze(self, samples):
        if not self.model_loaded:
            raise RuntimeError(
                "ML model is not trained"
            )

        features = samples_to_matrix(
            samples
        )

        predictions = self.model.predict(
            features
        )

        scores = self.model.score(
            features
        )

        results = []

        for index in range(len(samples)):
            results.append(
                {
                    "prediction": int(
                        predictions[index]
                    ),
                    "anomaly": bool(
                        predictions[index] == -1
                    ),
                    "score": float(
                        scores[index]
                    )
                }
            )

        return results