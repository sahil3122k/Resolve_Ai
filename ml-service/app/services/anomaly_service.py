
from app.services.feature_service import samples_to_matrix
from app.models.anomaly_model import AnomalyModel


ANOMALY_THRESHOLD = -0.519505


class AnomalyService:
    def __init__(
        self,
        model_path: str,
        threshold: float = ANOMALY_THRESHOLD
    ):
        self.model = AnomalyModel(
            model_path=model_path
        )

        self.threshold = threshold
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

        scores = self.model.score_samples(
            features
        )

        results = []

        for index in range(len(samples)):
            anomaly = bool(
                scores[index] < self.threshold
            )

            prediction = -1 if anomaly else 1

            results.append(
                {
                    "prediction": prediction,
                    "anomaly": anomaly,
                    "score": float(scores[index])
                }
            )

        return results
