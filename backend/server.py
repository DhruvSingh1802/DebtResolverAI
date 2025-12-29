from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from contextlib import asynccontextmanager
from datetime import datetime
import os
from typing import Optional, List
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============================================================================
# ENVIRONMENT & CONFIGURATION
# ============================================================================

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

# ============================================================================
# MOCK DATABASE
# ============================================================================

mock_data = {
    "borrowers": [],
    "conversations": [],
    "plans": []
}

class MockCollection:
    def __init__(self, name):
        self.name = name
        self.data = mock_data[name]
    
    async def find_one(self, query):
        for item in self.data:
            match = True
            for key, value in query.items():
                if item.get(key) != value:
                    match = False
                    break
            if match:
                return item
        return None
    
    async def find(self, query=None):
        return self
    
    async def insert_one(self, doc):
        doc["_id"] = str(len(self.data))
        self.data.append(doc)
        class Result:
            def __init__(self, id):
                self.inserted_id = id
        return Result(doc["_id"])
    
    async def update_one(self, query, update):
        for item in self.data:
            match = True
            for key, value in query.items():
                if item.get(key) != value:
                    match = False
                    break
            if match:
                item.update(update.get("$set", {}))
                break
    
    async def to_list(self, size):
        return self.data
    
    async def skip(self, n):
        self.skip_n = n
        return self
    
    async def limit(self, n):
        self.limit_n = n
        return self
    
    async def sort(self, field, direction):
        sorted_data = sorted(self.data, key=lambda x: x.get(field, ""), reverse=(direction == -1))
        self.data = sorted_data
        return self
    
    async def create_index(self, *args, **kwargs):
        pass

class MockDatabase:
    def __getitem__(self, name):
        return MockCollection(name)

database = MockDatabase()

# ============================================================================
# FASTAPI LIFECYCLE
# ============================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Mock lifecycle"""
    logger.info("✅ Mock database initialized")
    yield
    logger.info("❌ Mock database closed")

# ============================================================================
# FASTAPI APP INITIALIZATION
# ============================================================================

app = FastAPI(
    title="DebtResolve AI",
    description="AI-powered autonomous debt resolution platform",
    version="1.0.0",
    lifespan=lifespan
)

import os
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("BACKEND_CORS_ORIGIN", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================================
# PYDANTIC MODELS
# ============================================================================

class BorrowerCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str
    loan_amount: float = Field(..., gt=0)
    outstanding_balance: float = Field(..., gt=0)
    monthly_salary: float = Field(..., gt=0)
    monthly_expenses: float = Field(..., gt=0)
    loan_issue_date: str
    due_date: str
    days_overdue: int = Field(default=0, ge=0)
    previous_delays: int = Field(default=0, ge=0)

class BorrowerUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    outstanding_balance: Optional[float] = None
    monthly_salary: Optional[float] = None
    monthly_expenses: Optional[float] = None
    days_overdue: Optional[int] = None
    previous_delays: Optional[int] = None

class BorrowerResponse(BaseModel):
    id: str = Field(alias="_id")
    name: str
    email: str
    phone: str
    loan_amount: float
    outstanding_balance: float
    monthly_salary: float
    monthly_expenses: float
    loan_issue_date: str
    due_date: str
    days_overdue: int
    previous_delays: int
    risk_score: int
    risk_level: str
    repayment_probability: float
    created_at: str
    updated_at: str

    class Config:
        populate_by_name = True

class ChatMessage(BaseModel):
    message: str = Field(..., min_length=1, max_length=5000)
    borrower_id: str

class RepaymentPlan(BaseModel):
    plan_type: str
    duration_months: int
    monthly_emi: float
    total_amount: float
    waiver_amount: float
    description: str

class AnalyticsResponse(BaseModel):
    total_borrowers: int
    high_risk_count: int
    medium_risk_count: int
    low_risk_count: int
    total_outstanding: float
    average_balance: float
    active_cases: int
    resolved_cases: int

# ============================================================================
# RISK SCORING ALGORITHM
# ============================================================================

def calculate_risk_score(borrower: dict) -> tuple[int, str, float]:
    """Calculate risk score (0-100)"""
    score = 0
    
    # Days Overdue (0-40)
    days_overdue = borrower.get("days_overdue", 0)
    if days_overdue > 180:
        score += 40
    elif days_overdue > 90:
        score += 30
    elif days_overdue > 30:
        score += 20
    elif days_overdue > 0:
        score += 10
    
    # Debt-to-Income (0-30)
    dti = borrower.get("outstanding_balance", 0) / max(borrower.get("monthly_salary", 1), 1)
    if dti > 2.0:
        score += 30
    elif dti > 1.5:
        score += 22
    elif dti > 1.0:
        score += 15
    elif dti > 0.5:
        score += 8
    
    # Payment History (0-20)
    previous_delays = borrower.get("previous_delays", 0)
    if previous_delays > 10:
        score += 20
    elif previous_delays > 6:
        score += 15
    elif previous_delays > 3:
        score += 10
    elif previous_delays > 0:
        score += 5
    
    # Expense Ratio (0-10)
    expense_ratio = borrower.get("monthly_expenses", 0) / max(borrower.get("monthly_salary", 1), 1)
    if expense_ratio > 0.9:
        score += 10
    elif expense_ratio > 0.7:
        score += 7
    elif expense_ratio > 0.5:
        score += 4
    
    score = min(score, 100)
    
    if score >= 70:
        risk_level = "HIGH"
        repayment_prob = max(0.1, (100 - score) / 100)
    elif score >= 40:
        risk_level = "MEDIUM"
        repayment_prob = max(0.4, (100 - score) / 100)
    else:
        risk_level = "LOW"
        repayment_prob = max(0.7, (100 - score) / 100)
    
    return int(score), risk_level, round(repayment_prob, 2)

# ============================================================================
# REPAYMENT PLAN GENERATOR
# ============================================================================

def generate_repayment_plans(borrower: dict) -> List[RepaymentPlan]:
    """Generate 3 repayment plan options"""
    outstanding = borrower.get("outstanding_balance", 0)
    
    plans = []
    
    # Plan 1: Standard EMI (12 months)
    standard_emi = outstanding / 12
    plans.append(RepaymentPlan(
        plan_type="standard",
        duration_months=12,
        monthly_emi=round(standard_emi, 2),
        total_amount=round(outstanding, 2),
        waiver_amount=0.0,
        description="12-month repayment plan with no waiver"
    ))
    
    # Plan 2: Extended EMI (18 months, 10% waiver)
    extended_outstanding = outstanding * 0.9
    extended_emi = extended_outstanding / 18
    plans.append(RepaymentPlan(
        plan_type="extended",
        duration_months=18,
        monthly_emi=round(extended_emi, 2),
        total_amount=round(extended_outstanding, 2),
        waiver_amount=round(outstanding * 0.1, 2),
        description="18-month repayment plan with 10% interest waiver"
    ))
    
    # Plan 3: Settlement (50% lump sum)
    settlement_amount = outstanding * 0.5
    plans.append(RepaymentPlan(
        plan_type="settlement",
        duration_months=1,
        monthly_emi=round(settlement_amount, 2),
        total_amount=round(settlement_amount, 2),
        waiver_amount=round(outstanding * 0.5, 2),
        description="One-time settlement: pay 50% now, 50% waived"
    ))
    
    return plans

# ============================================================================
# API ENDPOINTS
# ============================================================================

@app.get("/api/")
async def health_check():
    return {
        "status": "ok",
        "message": "DebtResolve AI backend is running",
        "version": "1.0.0",
        "mode": "mock"
    }

@app.post("/api/borrowers", response_model=BorrowerResponse)
async def create_borrower(borrower: BorrowerCreate):
    existing = await database["borrowers"].find_one({"email": borrower.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")
    
    borrower_dict = borrower.dict()
    risk_score, risk_level, repayment_prob = calculate_risk_score(borrower_dict)
    
    now = datetime.utcnow().isoformat()
    doc = {
        **borrower_dict,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "repayment_probability": repayment_prob,
        "created_at": now,
        "updated_at": now
    }
    
    result = await database["borrowers"].insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    
    return BorrowerResponse(**doc)

@app.get("/api/borrowers", response_model=List[BorrowerResponse])
async def list_borrowers(skip: int = 0, limit: int = 100):
    borrowers = []
    all_borrowers = await database["borrowers"].to_list(None)
    for doc in all_borrowers[skip:skip+limit]:
        doc["_id"] = str(doc["_id"])
        borrowers.append(BorrowerResponse(**doc))
    return borrowers

@app.get("/api/borrowers/{borrower_id}", response_model=BorrowerResponse)
async def get_borrower(borrower_id: str):
    doc = await database["borrowers"].find_one({"_id": borrower_id})
    
    if not doc:
        raise HTTPException(status_code=404, detail="Borrower not found")
    
    doc["_id"] = str(doc["_id"])
    return BorrowerResponse(**doc)

@app.put("/api/borrowers/{borrower_id}", response_model=BorrowerResponse)
async def update_borrower(borrower_id: str, updates: BorrowerUpdate):
    borrower = await database["borrowers"].find_one({"_id": borrower_id})
    
    if not borrower:
        raise HTTPException(status_code=404, detail="Borrower not found")
    
    update_dict = updates.dict(exclude_unset=True)
    update_dict["updated_at"] = datetime.utcnow().isoformat()
    
    borrower.update(update_dict)
    risk_score, risk_level, repayment_prob = calculate_risk_score(borrower)
    update_dict["risk_score"] = risk_score
    update_dict["risk_level"] = risk_level
    update_dict["repayment_probability"] = repayment_prob
    
    await database["borrowers"].update_one(
        {"_id": borrower_id},
        {"$set": update_dict}
    )
    
    updated = await database["borrowers"].find_one({"_id": borrower_id})
    updated["_id"] = str(updated["_id"])
    return BorrowerResponse(**updated)

@app.get("/api/borrowers/{borrower_id}/risk")
async def get_risk(borrower_id: str):
    borrower = await database["borrowers"].find_one({"_id": borrower_id})
    
    if not borrower:
        raise HTTPException(status_code=404, detail="Borrower not found")
    
    return {
        "borrower_id": str(borrower["_id"]),
        "risk_score": borrower["risk_score"],
        "risk_level": borrower["risk_level"],
        "repayment_probability": borrower["repayment_probability"]
    }

@app.post("/api/borrowers/{borrower_id}/chat")
async def chat(borrower_id: str, message: ChatMessage):
    borrower = await database["borrowers"].find_one({"_id": borrower_id})
    
    if not borrower:
        raise HTTPException(status_code=404, detail="Borrower not found")
    
    ai_response = f"I understand your situation, {borrower['name']}. We're here to help. Your outstanding balance is ${borrower['outstanding_balance']:.2f}. Let's discuss a repayment plan that works for you."
    
    now = datetime.utcnow().isoformat()
    conversation = {
        "borrower_id": borrower_id,
        "user_message": message.message,
        "ai_response": ai_response,
        "timestamp": now
    }
    
    await database["conversations"].insert_one(conversation)
    
    return {
        "borrower_id": borrower_id,
        "user_message": message.message,
        "ai_response": ai_response,
        "timestamp": now
    }

@app.get("/api/borrowers/{borrower_id}/conversations")
async def get_conversations(borrower_id: str, limit: int = 50):
    conversations = []
    all_conversations = await database["conversations"].to_list(None)
    filtered = [c for c in all_conversations if c.get("borrower_id") == borrower_id]
    for doc in filtered[:limit]:
        doc["_id"] = str(doc.get("_id", ""))
        conversations.append(doc)
    return conversations

@app.get("/api/borrowers/{borrower_id}/plans", response_model=List[RepaymentPlan])
async def get_plans(borrower_id: str):
    borrower = await database["borrowers"].find_one({"_id": borrower_id})
    
    if not borrower:
        raise HTTPException(status_code=404, detail="Borrower not found")
    
    return generate_repayment_plans(borrower)

@app.post("/api/borrowers/{borrower_id}/plans")
async def save_plan(borrower_id: str, plan: RepaymentPlan):
    borrower = await database["borrowers"].find_one({"_id": borrower_id})
    
    if not borrower:
        raise HTTPException(status_code=404, detail="Borrower not found")
    
    now = datetime.utcnow().isoformat()
    plan_doc = {
        "borrower_id": borrower_id,
        **plan.dict(),
        "accepted_at": now
    }
    
    result = await database["plans"].insert_one(plan_doc)
    
    return {
        "plan_id": str(result.inserted_id),
        "status": "accepted",
        "message": f"Plan '{plan.plan_type}' accepted successfully"
    }

@app.get("/api/analytics", response_model=AnalyticsResponse)
async def get_analytics():
    borrowers = await database["borrowers"].to_list(None)
    
    if not borrowers:
        return AnalyticsResponse(
            total_borrowers=0,
            high_risk_count=0,
            medium_risk_count=0,
            low_risk_count=0,
            total_outstanding=0,
            average_balance=0,
            active_cases=0,
            resolved_cases=0
        )
    
    high_risk = sum(1 for b in borrowers if b.get("risk_level") == "HIGH")
    medium_risk = sum(1 for b in borrowers if b.get("risk_level") == "MEDIUM")
    low_risk = sum(1 for b in borrowers if b.get("risk_level") == "LOW")
    total_outstanding = sum(b.get("outstanding_balance", 0) for b in borrowers)
    average_balance = total_outstanding / len(borrowers) if borrowers else 0
    
    active_cases = sum(1 for b in borrowers if b.get("days_overdue", 0) > 0)
    resolved_cases = len(borrowers) - active_cases
    
    return AnalyticsResponse(
        total_borrowers=len(borrowers),
        high_risk_count=high_risk,
        medium_risk_count=medium_risk,
        low_risk_count=low_risk,
        total_outstanding=round(total_outstanding, 2),
        average_balance=round(average_balance, 2),
        active_cases=active_cases,
        resolved_cases=resolved_cases
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
