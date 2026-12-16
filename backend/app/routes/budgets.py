
from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.budget import Budget
from app.models.transaction import Transaction


router = APIRouter(
    prefix="/api/budgets",
    tags=["Budget Management"]
)


class BudgetCreate(BaseModel):
    user_id: int = Field(default=1, gt=0)
    category: str = Field(min_length=1, max_length=100)
    monthly_limit: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    month: int = Field(ge=1, le=12)
    year: int = Field(ge=2000, le=2100)


@router.post("/")
def create_budget(
    budget_data: BudgetCreate,
    db: Session = Depends(get_db)
):
    category = budget_data.category.strip().title()

    if not category:
        raise HTTPException(
            status_code=400,
            detail="Category cannot be empty."
        )

    existing_budget = (
        db.query(Budget)
        .filter(
            Budget.user_id == budget_data.user_id,
            Budget.category.ilike(category),
            Budget.month == budget_data.month,
            Budget.year == budget_data.year
        )
        .first()
    )

    if existing_budget:
        existing_budget.monthly_limit = budget_data.monthly_limit
        db.commit()
        db.refresh(existing_budget)

        return {
            "message": "Existing budget updated successfully",
            "budget": {
                "id": existing_budget.id,
                "user_id": existing_budget.user_id,
                "category": existing_budget.category,
                "monthly_limit": float(existing_budget.monthly_limit),
                "month": existing_budget.month,
                "year": existing_budget.year
            }
        }

    new_budget = Budget(
        user_id=budget_data.user_id,
        category=category,
        monthly_limit=budget_data.monthly_limit,
        month=budget_data.month,
        year=budget_data.year
    )

    db.add(new_budget)
    db.commit()
    db.refresh(new_budget)

    return {
        "message": "Budget created successfully",
        "budget": {
            "id": new_budget.id,
            "user_id": new_budget.user_id,
            "category": new_budget.category,
            "monthly_limit": float(new_budget.monthly_limit),
            "month": new_budget.month,
            "year": new_budget.year
        }
    }


@router.get("/")
def get_budgets(
    user_id: int = Query(default=1, gt=0),
    month: int = Query(default=None, ge=1, le=12),
    year: int = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db)
):
    today = date.today()
    selected_month = month or today.month
    selected_year = year or today.year

    budgets = (
        db.query(Budget)
        .filter(
            Budget.user_id == user_id,
            Budget.month == selected_month,
            Budget.year == selected_year
        )
        .all()
    )

    results = []

    for budget in budgets:
        category_key = budget.category.strip().casefold()

        transactions = (
            db.query(Transaction)
            .filter(
                Transaction.user_id == user_id,
                Transaction.transaction_type.ilike("expense"),
                Transaction.category.ilike(budget.category),
                Transaction.transaction_date >= date(
                    selected_year, selected_month, 1
                ),
                Transaction.transaction_date < (
                    date(selected_year + 1, 1, 1)
                    if selected_month == 12
                    else date(selected_year, selected_month + 1, 1)
                )
            )
            .all()
        )

        spent = sum(
            (Decimal(str(item.amount)) for item in transactions),
            Decimal("0.00")
        )

        limit = Decimal(str(budget.monthly_limit))
        remaining = limit - spent
        percentage = (spent / limit * 100) if limit > 0 else Decimal("0")

        results.append({
            "id": budget.id,
            "category": budget.category,
            "monthly_limit": float(limit),
            "spent": float(spent),
            "remaining": float(remaining),
            "percentage_used": round(float(percentage), 2),
            "status": (
                "exceeded" if spent > limit
                else "completed" if spent == limit
                else "within_budget"
            )
        })

    return {
        "month": selected_month,
        "year": selected_year,
        "total_budget": round(
            sum(item["monthly_limit"] for item in results), 2
        ),
        "total_spent": round(
            sum(item["spent"] for item in results), 2
        ),
        "budgets": results
    }
