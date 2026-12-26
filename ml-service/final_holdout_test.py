
from pathlib import Path

import joblib
import numpy as np

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
)

from train_model import generate_normal_training_data


BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    BASE_DIR
    / "artifacts"
    / "isolation_forest_candidate.joblib"
)

OLD_THRESHOLD = -0.523928
CALIBRATED_THRESHOLD = -0.519505

SCENARIOS = [
    ("High CPU", 200, 250),
    ("High Memory", 250, 300),
    ("High Latency", 300, 350),
    ("High Error Rate", 350, 400),
]


def generate_holdout_data():
    normal = generate_normal_training_data(
        samples=200,
        seed=2047
    )

    anomalies = generate_normal_training_data(
        samples=200,
        seed=2048
    ).copy()

    anomalies[0:50, 0] = np.random.default_rng(4047).uniform(
        95, 100, 50
    )

    anomalies[50:100, 1] = np.random.default_rng(4048).uniform(
        90, 100, 50
    )

    anomalies[100:150, 2] = np.random.default_rng(4049).uniform(
        1500, 8000, 50
    )

    anomalies[150:200, 3] = np.random.default_rng(4050).uniform(
        0.20, 0.95, 50
    )

    X = np.vstack([normal, anomalies])
    y = np.array([1] * 200 + [-1] * 200)

    return X, y


def evaluate_threshold(scores, y_true, threshold, label):
    predictions = np.where(
        scores < threshold,
        -1,
        1
    )

    matrix = confusion_matrix(
        y_true,
        predictions,
        labels=[1, -1]
    )

    tn, fp, fn, tp = matrix.ravel()

    print(f"\n{label}")
    print("-" * 55)
    print(f"Threshold: {threshold:.6f}")
    print(f"Accuracy: {accuracy_score(y_true, predictions):.4f}")

    print(
        "Precision:",
        f"{precision_score(y_true, predictions, pos_label=-1, zero_division=0):.4f}"
    )

    print(
        "Recall:",
        f"{recall_score(y_true, predictions, pos_label=-1, zero_division=0):.4f}"
    )

    print(
        "F1-score:",
        f"{f1_score(y_true, predictions, pos_label=-1, zero_division=0):.4f}"
    )

    print("\nConfusion matrix:")
    print(matrix)

    print(f"False positives: {fp}")
    print(f"Missed anomalies: {fn}")

    print("\nScenario detection:")

    for name, start, end in SCENARIOS:
        detected = np.sum(
            predictions[start:end] == -1
        )

        print(f"{name}: {detected}/50")

    return predictions


def main():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Candidate model not found: {MODEL_PATH}"
        )

    model = joblib.load(MODEL_PATH)

    X_test, y_test = generate_holdout_data()

    scores = model.score_samples(X_test)

    print("\nRESOLVEAI - FINAL INDEPENDENT HOLDOUT TEST")
    print("=" * 65)
    print("Samples: 400")
    print("Normal: 200")
    print("Anomalies: 200")

    evaluate_threshold(
        scores,
        y_test,
        OLD_THRESHOLD,
        "OLD THRESHOLD"
    )

    evaluate_threshold(
        scores,
        y_test,
        CALIBRATED_THRESHOLD,
        "CALIBRATED THRESHOLD"
    )

    print("\nHOLDOUT TEST COMPLETED")
    print("No model artifacts were modified.")


if __name__ == "__main__":
    main()
