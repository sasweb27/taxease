import sys
import logging

from core.orchestrator import Orchestrator

# Configure root logger to output to stdout
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    stream=sys.stdout
)

logger = logging.getLogger("TaxEaseMain")

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any

from backend.logic.services.tax_engine import SARSTaxEngine

app = FastAPI(title="TaxEase Calculations API")

class PITRequest(BaseModel):
    income: float
    age: Optional[int] = None
    year: Optional[str] = None
    medical_members: Optional[int] = None
    pension_deduction: Optional[float] = None

@app.post("/api/calculate/pit")
def calculate_pit_endpoint(req: PITRequest):
    result = SARSTaxEngine.calculate_pit(
        income=req.income,
        age=req.age,
        year=req.year,
        medical_members=req.medical_members,
        pension_deduction=req.pension_deduction
    )
    return result

class VATRequest(BaseModel):
    amount: float
    direction: str = "exclusive_to_inclusive"

@app.post("/api/calculate/vat")
def calculate_vat_endpoint(req: VATRequest):
    return SARSTaxEngine.calculate_vat(req.amount, req.direction)

class CGTRequest(BaseModel):
    gain: float
    entity_type: str = "individual"
    is_primary_residence: bool = False
    is_small_business: bool = False
    year: Optional[str] = None

@app.post("/api/calculate/cgt")
def calculate_cgt_endpoint(req: CGTRequest):
    return SARSTaxEngine.calculate_cgt(
        gain=req.gain,
        entity_type=req.entity_type,
        is_primary_residence=req.is_primary_residence,
        is_small_business=req.is_small_business,
        year=req.year
    )

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}

