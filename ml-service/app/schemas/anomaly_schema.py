from pydantic import BaseModel, ConfigDict, Field


class MetricSample(BaseModel):
    model_config = ConfigDict(extra="forbid")

    cpu: float = Field(
        ge=0,
        le=100
    )

    memory: float = Field(
        ge=0,
        le=100
    )

    latency: float = Field(
        ge=0
    )

    errorRate: float = Field(
        ge=0,
        le=1
    )


class TrainingRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    samples: list[MetricSample] = Field(
        min_length=10,
        max_length=10000
    )


class AnomalyRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    samples: list[MetricSample] = Field(
        min_length=1,
        max_length=1000
    )