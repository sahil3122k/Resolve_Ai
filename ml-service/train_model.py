
from pathlib import Path

import numpy as np

from app.models.anomaly_model import AnomalyModel


BASE_DIR = Path(__file__).resolve().parent

# Keep the existing production/demo model untouched.
MODEL_PATH = (
    BASE_DIR
    / "artifacts"
    / "isolation_forest_candidate.joblib"
)

RANDOM_SEED = 42
TRAINING_SAMPLES = 1000


def generate_normal_training_data(
    samples=TRAINING_SAMPLES,
    seed=RANDOM_SEED
):
    rng = np.random.default_rng(seed)

    # CPU usage: normal operating range
    cpu = rng.normal(
        loc=45,
        scale=12,
        size=samples
    )

    cpu = np.clip(cpu, 10, 85)

    # Memory has some relationship with CPU.
    memory = (
        45
        + (cpu * 0.25)
        + rng.normal(0, 8, samples)
    )

    memory = np.clip(memory, 20, 85)

    # Latency increases somewhat with resource utilization.
    latency = (
        80
        + (cpu * 2.2)
        + (memory * 0.6)
        + rng.normal(0, 35, samples)
    )

    latency = np.clip(latency, 40, 600)

    # Low error rates are expected during normal operation.
    error_rate = rng.beta(
        2,
        100,
        samples
    )

    error_rate = np.clip(
        error_rate,
        0.0,
        0.08
    )

    # Required feature order:
    # CPU, Memory, Latency, Error Rate
    training_data = np.column_stack(
        [
            cpu,
            memory,
            latency,
            error_rate
        ]
    ).astype(np.float32)

    return training_data


def main():
    training_data = generate_normal_training_data()

    print("Training dataset generated")
    print(f"Samples: {len(training_data)}")
    print(f"Features: {training_data.shape[1]}")

    print("\nFeature ranges:")

    feature_names = [
        "CPU",
        "Memory",
        "Latency",
        "Error Rate"
    ]

    for index, name in enumerate(feature_names):
        print(
            f"{name}: "
            f"min={training_data[:, index].min():.4f}, "
            f"max={training_data[:, index].max():.4f}, "
            f"mean={training_data[:, index].mean():.4f}"
        )

    model = AnomalyModel(
        model_path=str(MODEL_PATH)
    )

    model.train(training_data)

    model.save()

    print("\nCandidate model trained successfully.")
    print(f"Saved to: {MODEL_PATH}")


if __name__ == "__main__":
    main()
