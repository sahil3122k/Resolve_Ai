from pathlib import Path

from fastapi import FastAPI, HTTPException

from app.schemas.anomaly_schema import (
    AnomalyRequest,
    TrainingRequest
)

from app.services.anomaly_service import (
    AnomalyService
)


BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = (
    BASE_DIR
    / "artifacts"
    / "isolation_forest_candidate.joblib"
)



app = FastAPI(
    title="ResolveAI ML Service",
    version="1.0.0"
)


anomaly_service = AnomalyService(
    model_path=str(MODEL_PATH)
)


@app.get("/health")
def health_check():
    return {
        "success": True,
        "service": "ResolveAI ML Service",
        "status": "healthy"
    }


@app.get("/ready")
def readiness_check():
    if not anomaly_service.model_loaded:
        return {
            "success": False,
            "service": "ResolveAI ML Service",
            "status": "not_ready",
            "model_loaded": False
        }

    return {
        "success": True,
        "service": "ResolveAI ML Service",
        "status": "ready",
        "model_loaded": True
    }


@app.post("/train")
def train_model(
    request: TrainingRequest
):
    try:
        result = anomaly_service.train(
            request.samples
        )

        return {
            "success": True,
            "message": "Model trained successfully",
            "training": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@app.post("/anomaly")
def detect_anomaly(
    request: AnomalyRequest
):
    try:
        results = anomaly_service.analyze(
            request.samples
        )

        return {
            "success": True,
            "results": results
        }

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )