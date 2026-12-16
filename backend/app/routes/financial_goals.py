
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.financial_goal import FinancialGoal
from app.schemas.financial_goal import (
    FinancialGoalCreate,
    FinancialGoalUpdate,
    FinancialGoalResponse,
    FinancialGoalSummary,
)

router = APIRouter(
    prefix="/api/financial-goals",
    tags=["Financial Goals"]
)


# ==========================================
# CREATE A FINANCIAL GOAL
# ==========================================

@router.post("/", response_model=FinancialGoalResponse,
             status_code=status.HTTP_201_CREATED)
def create_goal(
    goal: FinancialGoalCreate,
    db: Session = Depends(get_db)
):
    if goal.saved_amount > goal.target_amount:
        raise HTTPException(
            status_code=400,
            detail="Saved amount cannot exceed target amount."
        )

    new_goal = FinancialGoal(
        user_id=goal.user_id,
        title=goal.title,
        description=goal.description,
        target_amount=goal.target_amount,
        saved_amount=goal.saved_amount,
        deadline=goal.deadline
    )

    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)

    return new_goal


# ==========================================
# GET ALL FINANCIAL GOALS
# ==========================================

@router.get("/", response_model=list[FinancialGoalResponse])
def get_goals(
    user_id: int = 1,
    db: Session = Depends(get_db)
):
    goals = (
        db.query(FinancialGoal)
        .filter(FinancialGoal.user_id == user_id)
        .order_by(FinancialGoal.created_at.desc())
        .all()
    )

    return goals


# ==========================================
# GET FINANCIAL GOALS SUMMARY
# ==========================================

@router.get("/summary", response_model=FinancialGoalSummary)
def get_goals_summary(
    user_id: int = 1,
    db: Session = Depends(get_db)
):
    goals = (
        db.query(FinancialGoal)
        .filter(FinancialGoal.user_id == user_id)
        .all()
    )

    total_goals = len(goals)

    total_target = sum(
        (goal.target_amount for goal in goals),
        Decimal("0")
    )

    total_saved = sum(
        (goal.saved_amount for goal in goals),
        Decimal("0")
    )

    remaining = max(
        total_target - total_saved,
        Decimal("0")
    )

    progress = (
        float(total_saved / total_target * 100)
        if total_target > 0
        else 0.0
    )

    return {
        "total_goals": total_goals,
        "total_target_amount": total_target,
        "total_saved_amount": total_saved,
        "total_remaining_amount": remaining,
        "overall_progress": round(progress, 2)
    }


# ==========================================
# UPDATE A FINANCIAL GOAL
# ==========================================

@router.put("/{goal_id}", response_model=FinancialGoalResponse)
def update_goal(
    goal_id: int,
    goal_data: FinancialGoalUpdate,
    user_id: int = 1,
    db: Session = Depends(get_db)
):
    goal = (
        db.query(FinancialGoal)
        .filter(
            FinancialGoal.id == goal_id,
            FinancialGoal.user_id == user_id
        )
        .first()
    )

    if not goal:
        raise HTTPException(
            status_code=404,
            detail="Financial goal not found."
        )

    update_data = goal_data.model_dump(exclude_unset=True)

    new_target = update_data.get(
        "target_amount", goal.target_amount
    )
    new_saved = update_data.get(
        "saved_amount", goal.saved_amount
    )

    if new_saved > new_target:
        raise HTTPException(
            status_code=400,
            detail="Saved amount cannot exceed target amount."
        )

    for field, value in update_data.items():
        setattr(goal, field, value)

    db.commit()
    db.refresh(goal)

    return goal


# ==========================================
# DELETE A FINANCIAL GOAL
# ==========================================

@router.delete("/{goal_id}")
def delete_goal(
    goal_id: int,
    user_id: int = 1,
    db: Session = Depends(get_db)
):
    goal = (
        db.query(FinancialGoal)
        .filter(
            FinancialGoal.id == goal_id,
            FinancialGoal.user_id == user_id
        )
        .first()
    )

    if not goal:
        raise HTTPException(
            status_code=404,
            detail="Financial goal not found."
        )

    db.delete(goal)
    db.commit()

    return {
        "message": "Financial goal deleted successfully."
    }
