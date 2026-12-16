
from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# ==========================================
# CREATE FINANCIAL GOAL
# ==========================================

class FinancialGoalCreate(BaseModel):
    user_id: int = Field(default=1, gt=0)
    title: str = Field(..., min_length=1, max_length=150)
    description: Optional[str] = Field(
        default=None,
        max_length=500
    )
    target_amount: Decimal = Field(..., gt=0)
    saved_amount: Decimal = Field(default=Decimal("0"), ge=0)
    deadline: Optional[date] = None


# ==========================================
# UPDATE FINANCIAL GOAL
# ==========================================

class FinancialGoalUpdate(BaseModel):
    title: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=150
    )
    description: Optional[str] = Field(
        default=None,
        max_length=500
    )
    target_amount: Optional[Decimal] = Field(
        default=None,
        gt=0
    )
    saved_amount: Optional[Decimal] = Field(
        default=None,
        ge=0
    )
    deadline: Optional[date] = None


# ==========================================
# FINANCIAL GOAL RESPONSE
# ==========================================

class FinancialGoalResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: Optional[str]
    target_amount: Decimal
    saved_amount: Decimal
    deadline: Optional[date]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# GOAL SUMMARY RESPONSE
# ==========================================

class FinancialGoalSummary(BaseModel):
    total_goals: int
    total_target_amount: Decimal
    total_saved_amount: Decimal
    total_remaining_amount: Decimal
    overall_progress: float
