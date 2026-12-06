import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from app.model.predictor import load_or_train_model, predict_waterlogging

load_dotenv()

app = FastAPI(
    title="DrainEye AI Service",
    description="Waterlogging risk prediction microservice",
    version="0.2.0",
)

backend_url = os.getenv("BACKEND_URL", "http://localhost:5000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[backend_url, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ml_model = load_or_train_model()


class PredictionRequest(BaseModel):
    rainfall_mm: float = Field(..., ge=0, le=300)
    humidity: float = Field(75, ge=0, le=100)
    blocked_drains: int = Field(0, ge=0, le=50)
    elevation_m: float = Field(12, ge=0, le=500)
    drainage_capacity: float = Field(70, ge=0, le=100)


@app.get("/health")
def health_check():
    return {
        "ok": True,
        "service": "draineye-ai",
        "model_ready": ml_model is not None,
    }


@app.post("/predict")
def predict(payload: PredictionRequest):
    result = predict_waterlogging(
        model=ml_model,
        rainfall_mm=payload.rainfall_mm,
        humidity=payload.humidity,
        blocked_drains=payload.blocked_drains,
        elevation_m=payload.elevation_m,
        drainage_capacity=payload.drainage_capacity,
    )
    return {"ok": True, **result}
