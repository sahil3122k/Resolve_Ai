
from pathlib import Path

import joblib
import numpy as np

from sklearn.metrics import (
    confusion_matrix,
    precision_score,
    recall_score,
    f1_score,
)

from train_model import generate_normal_training_data


BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    BASE_DIR
    / "artifacts"
    / "isolation_forest_candidate.joblib"
)

MINIMUM_RECALL = 0.95

SCENARIOS = [
    ("High CPU", 200, 250),
    ("High Memory", 250, 300),
    ("High Latency", 300, 350),
    ("High Error Rate", 350, 400),
]


def generate_validation_data():
    # Independent seeds: do not reuse the previous test data.
    normal = generate_normal_training_data(
        samples=200,
        seed=2037
    )

    anomalies = generate_normal_training_data(
        samples=200,
        seed=2038
    ).copy()

    # Inject high CPU anomalies.
    anomalies[0:50, 0] = np.random.default_rng(3037).uniform(
        95, 100, 50
    )

    # Inject high memory anomalies.
    anomalies[50:100, 1] = np.random.default_rng(3038).uniform(
        90, 100, 50
    )

    # Inject high latency anomalies.
    anomalies[100:150, 2] = np.random.default_rng(3039).uniform(
        1500, 8000, 50
    )

    # Inject high error-rate anomalies.
    anomalies[150:200, 3] = np.random.default_rng(3040).uniform(
        0.20, 0.95, 50
    )

    X = np.vstack([normal, anomalies])
    y = np.array([1] * 200 + [-1] * 200)

    return X, y


def main():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Candidate model not found: {MODEL_PATH}"
        )

    model = joblib.load(MODEL_PATH)

    X_validation, y_validation = generate_validation_data()

    scores = model.score_samples(X_validation)

    # Search candidate thresholds using validation scores.
    candidate_thresholds = np.unique(scores)

    best_result = None

    for threshold in candidate_thresholds:

        predictions = np.where(
            scores < threshold,
            -1,
            1
        )

        precision = precision_score(
            y_validation,
            predictions,
            pos_label=-1,
            zero_division=0
        )

        recall = recall_score(
            y_validation,
            predictions,
            pos_label=-1,
            zero_division=0
        )

        f1 = f1_score(
            y_validation,
            predictions,
            pos_label=-1,
            zero_division=0
        )

        if recall < MINIMUM_RECALL:
            continue

        # Maximize precision, then F1 if precision ties.
        result = {
            "threshold": float(threshold),
            "precision": float(precision),
            "recall": float(recall),
            "f1": float(f1),
            "predictions": predictions,
        }

        if (
            best_result is None
            or (result["precision"], result["f1"])
            > (best_result["precision"], best_result["f1"])
        ):
            best_result = result

    print("\nRESOLVEAI - VALIDATION THRESHOLD CALIBRATION")
    print("=" * 65)

    if best_result is None:
        print(
            "No threshold achieved the minimum recall target of "
            f"{MINIMUM_RECALL:.0%}."
        )
        print("Model improvement is required before calibration.")
        return

    predictions = best_result["predictions"]

    matrix = confusion_matrix(
        y_validation,
        predictions,
        labels=[1, -1]
    )

    tn, fp, fn, tp = matrix.ravel()

    print(f"Minimum recall target: {MINIMUM_RECALL:.0%}")
    print(f"Selected threshold: {best_result['threshold']:.6f}")
    print(f"Precision: {best_result['precision']:.4f}")
    print(f"Recall: {best_result['recall']:.4f}")
    print(f"F1-score: {best_result['f1']:.4f}")

    print("\nConfusion matrix:")
    print(matrix)

    print(f"\nTrue negatives: {tn}")
    print(f"False positives: {fp}")
    print(f"False negatives: {fn}")
    print(f"True positives: {tp}")

    print("\nScenario detection:")

    for name, start, end in SCENARIOS:
        detected = np.sum(
            predictions[start:end] == -1
        )
        print(f"{name}: {detected}/50")

    print("\nCalibration completed.")
    print("Do not replace the existing model artifact yet.")


if __name__ == "__main__":
    main()
