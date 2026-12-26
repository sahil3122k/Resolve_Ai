
from pathlib import Path

import joblib
import numpy as np

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_score,
    recall_score,
    f1_score
)

from train_model import generate_normal_training_data


BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    BASE_DIR
    / "artifacts"
    / "isolation_forest_candidate.joblib"
)

RANDOM_SEED = 2027


def generate_test_data():
    rng = np.random.default_rng(RANDOM_SEED)

    # 200 independent normal samples.
    normal = generate_normal_training_data(
        samples=200,
        seed=RANDOM_SEED
    )

    # Start with realistic baseline samples.
    anomalies = generate_normal_training_data(
        samples=200,
        seed=RANDOM_SEED + 1
    )

    # Four anomaly scenarios, 50 samples each.
    anomalies[0:50, 0] = rng.uniform(95, 100, 50)
    anomalies[50:100, 1] = rng.uniform(90, 100, 50)
    anomalies[100:150, 2] = rng.uniform(1500, 8000, 50)
    anomalies[150:200, 3] = rng.uniform(0.20, 0.95, 50)

    # Expected labels:
    # 1 = normal
    # -1 = anomaly
    X_test = np.vstack([normal, anomalies])

    y_test = np.array(
        [1] * 200 + [-1] * 200
    )

    return X_test, y_test


def main():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Candidate model not found: {MODEL_PATH}"
        )

    print("Loading candidate model...")

    model = joblib.load(MODEL_PATH)

    X_test, y_test = generate_test_data()

    print(f"Test samples: {len(X_test)}")
    print(f"Features: {X_test.shape[1]}")

    predictions = model.predict(X_test)

    # Isolation Forest:
    # 1 = normal
    # -1 = anomaly

    print("\n========== MODEL EVALUATION ==========")

    print(
        "Accuracy:",
        round(accuracy_score(y_test, predictions), 4)
    )

    print(
        "Precision:",
        round(
            precision_score(
                y_test,
                predictions,
                pos_label=-1,
                zero_division=0
            ),
            4
        )
    )

    print(
        "Recall:",
        round(
            recall_score(
                y_test,
                predictions,
                pos_label=-1,
                zero_division=0
            ),
            4
        )
    )

    print(
        "F1 Score:",
        round(
            f1_score(
                y_test,
                predictions,
                pos_label=-1,
                zero_division=0
            ),
            4
        )
    )

    print("\nConfusion Matrix")
    print("Rows = actual [normal, anomaly]")
    print("Columns = predicted [normal, anomaly]")

    matrix = confusion_matrix(
        y_test,
        predictions,
        labels=[1, -1]
    )

    print(matrix)

    print("\nDetailed Classification Report")

    print(
        classification_report(
            y_test,
            predictions,
            labels=[1, -1],
            target_names=["Normal", "Anomaly"],
            zero_division=0
        )
    )

    # Evaluate each anomaly scenario separately.
    print("\nScenario Detection Results")

    scenario_names = [
        "High CPU",
        "High Memory",
        "High Latency",
        "High Error Rate"
    ]

    for index, name in enumerate(scenario_names):
        start = 200 + (index * 50)
        end = start + 50

        scenario_predictions = predictions[start:end]

        detected = np.sum(
            scenario_predictions == -1
        )

        print(
            f"{name}: {detected}/50 anomalies detected"
        )


if __name__ == "__main__":
    main()
