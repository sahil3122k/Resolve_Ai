import numpy as np


FEATURE_NAMES = [
    "cpu",
    "memory",
    "latency",
    "errorRate"
]


def samples_to_matrix(samples):
    matrix = [
        [
            sample.cpu,
            sample.memory,
            sample.latency,
            sample.errorRate
        ]
        for sample in samples
    ]

    return np.asarray(
        matrix,
        dtype=np.float32
    )