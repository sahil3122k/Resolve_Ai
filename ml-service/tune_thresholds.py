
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
from evaluate_model import generate_test_data


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "artifacts" / "isolation_forest_candidate.joblib"

CONTAMINATION_LEVELS = [0.01, 0.02, 0.03, 0.05, 0.10]

SCENARIOS = [
    ("High CPU", 200, 250),
    ("High Memory", 250, 300),
    ("High Latency", 300, 350),
    ("High Error Rate", 350, 400),
]


def main():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Candidate model not found: {MODEL_PATH}"
        )

    model = joblib.load(MODEL_PATH)

    # Re-create the exact normal training distribution.
    training_data = generate_normal_training_data(
        samples=1000,
        seed=42
    )

    # Use the same test dataset as the previous evaluation.
    X_test, y_test = generate_test_data()

    # Isolation Forest: lower score_samples() means more anomalous.
    training_scores = model.score_samples(training_data)
    test_scores = model.score_samples(X_test)

    print("\nRESOLVEAI - THRESHOLD CALIBRATION")
    print("=" * 65)

    for contamination in CONTAMINATION_LEVELS:

        # Set threshold using the lower tail of training scores.
        threshold = np.quantile(
            training_scores,
            contamination
        )

        predictions = np.where(
            test_scores < threshold,
            -1,
            1
        )

        matrix = confusion_matrix(
            y_test,
            predictions,
            labels=[1, -1]
        )

        tn, fp, fn, tp = matrix.ravel()

        precision = precision_score(
            y_test,
            predictions,
            pos_label=-1,
            zero_division=0
        )

        recall = recall_score(
            y_test,
            predictions,
            pos_label=-1,
            zero_division=0
        )

        f1 = f1_score(
            y_test,
            predictions,
            pos_label=-1,
            zero_division=0
        )

        false_positive_rate = fp / (fp + tn)

        print(f"\nCalibration level: {contamination:.0%}")
        print(f"Score threshold: {threshold:.6f}")
        print(f"Precision: {precision:.4f}")
        print(f"Recall: {recall:.4f}")
        print(f"F1-score: {f1:.4f}")
        print(f"False positives: {fp}/200")
        print(f"False positive rate: {false_positive_rate:.2%}")
        print(f"Missed anomalies: {fn}/200")

        print("Scenario detection:")

        for name, start, end in SCENARIOS:
            detected = np.sum(
                predictions[start:end] == -1
            )
            print(f"  {name}: {detected}/50")


if __name__ == "__main__":
    main()
