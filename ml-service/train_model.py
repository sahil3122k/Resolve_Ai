from pathlib import Path

import numpy as np

from app.models.anomaly_model import AnomalyModel


BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    BASE_DIR
    / "artifacts"
    / "isolation_forest.joblib"
)


def main():
    training_data = np.array(
        [
            [40, 50, 100, 0.01],
            [42, 52, 110, 0.01],
            [45, 55, 120, 0.02],
            [48, 57, 130, 0.02],
            [50, 60, 140, 0.01],
            [43, 53, 115, 0.01],
            [46, 56, 125, 0.02],
            [49, 58, 135, 0.01],
            [44, 54, 118, 0.01],
            [47, 55, 128, 0.02]
        ],
        dtype=float
    )

    model = AnomalyModel(
        model_path=str(MODEL_PATH)
    )

    model.train(training_data)

    model.save()

    print(
        f"Model trained and saved to: {MODEL_PATH}"
    )


if __name__ == "__main__":
    main()