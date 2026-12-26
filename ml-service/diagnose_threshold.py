
from pathlib import Path

import joblib
import numpy as np

from train_model import generate_normal_training_data
from evaluate_model import generate_test_data


BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    BASE_DIR
    / "artifacts"
    / "isolation_forest_candidate.joblib"
)

FEATURE_NAMES = ["CPU", "Memory", "Latency", "ErrorRate"]

SCENARIOS = [
    ("High CPU", 200, 250),
    ("High Memory", 250, 300),
    ("High Latency", 300, 350),
    ("High Error Rate", 350, 400),
]

CALIBRATION_LEVEL = 0.10


def main():
    model = joblib.load(MODEL_PATH)

    training_data = generate_normal_training_data(
        samples=1000,
        seed=42
    )

    X_test, y_test = generate_test_data()

    training_scores = model.score_samples(training_data)
    test_scores = model.score_samples(X_test)

    threshold = np.quantile(
        training_scores,
        CALIBRATION_LEVEL
    )

    predictions = np.where(
        test_scores < threshold,
        -1,
        1
    )

    false_positive_indices = np.where(
        (y_test == 1) & (predictions == -1)
    )[0]

    false_negative_indices = np.where(
        (y_test == -1) & (predictions == 1)
    )[0]

    print("\nRESOLVEAI - MODEL ERROR DIAGNOSTICS")
    print("=" * 65)
    print(f"Threshold: {threshold:.6f}")

    print("\nFALSE POSITIVES")
    print("Normal events incorrectly classified as anomalies")

    for index in false_positive_indices[:15]:
        values = X_test[index]

        print(
            f"Index={index}, "
            f"Score={test_scores[index]:.6f}, "
            f"CPU={values[0]:.2f}, "
            f"Memory={values[1]:.2f}, "
            f"Latency={values[2]:.2f}, "
            f"ErrorRate={values[3]:.4f}"
        )

    print(f"\nTotal false positives: {len(false_positive_indices)}")

    print("\nFALSE NEGATIVES")
    print("Anomalies incorrectly classified as normal")

    for index in false_negative_indices:
        values = X_test[index]

        print(
            f"Index={index}, "
            f"Score={test_scores[index]:.6f}, "
            f"CPU={values[0]:.2f}, "
            f"Memory={values[1]:.2f}, "
            f"Latency={values[2]:.2f}, "
            f"ErrorRate={values[3]:.4f}"
        )

    print(f"\nTotal false negatives: {len(false_negative_indices)}")

    print("\nMISSED ANOMALIES BY SCENARIO")

    for name, start, end in SCENARIOS:
        missed = np.sum(
            predictions[start:end] == 1
        )

        print(f"{name}: {missed}/50 missed")

    print("\nDIAGNOSTICS COMPLETED")


if __name__ == "__main__":
    main()
