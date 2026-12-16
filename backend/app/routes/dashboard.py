
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date

from app.database.connection import get_db
from app.models.transaction import Transaction

router = APIRouter(
    prefix="/api",
    tags=["Dashboard"]
)


@router.get("/dashboard")
def get_dashboard(
    user_id: int = 1,
    db: Session = Depends(get_db)
):
    today = date.today()

    transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .order_by(Transaction.transaction_date.desc())
        .all()
    )

    total_income = 0.0
    total_expenses = 0.0
    monthly_income = 0.0
    monthly_expenses = 0.0

    monthly_totals = {
        month: {"income": 0.0, "expenses": 0.0}
        for month in range(1, 13)
    }

    for transaction in transactions:
        amount = float(transaction.amount)
        transaction_type = transaction.transaction_type.lower()

        if transaction_type == "income":
            total_income += amount
        elif transaction_type == "expense":
            total_expenses += amount

        if (
            transaction.transaction_date.year == today.year
            and transaction.transaction_date.month == today.month
        ):
            if transaction_type == "income":
                monthly_income += amount
            elif transaction_type == "expense":
                monthly_expenses += amount

        if transaction.transaction_date.year == today.year:
            month = transaction.transaction_date.month

            if transaction_type == "income":
                monthly_totals[month]["income"] += amount
            elif transaction_type == "expense":
                monthly_totals[month]["expenses"] += amount

    total_balance = total_income - total_expenses
    monthly_savings = monthly_income - monthly_expenses

    recent_transactions = []

    for transaction in transactions[:5]:
        recent_transactions.append({
            "id": transaction.id,
            "title": transaction.category,
            "category": transaction.category,
            "amount": float(transaction.amount),
            "type": transaction.transaction_type,
            "date": transaction.transaction_date.isoformat()
        })

    month_names = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ]

    monthly_chart = []

    for month in range(1, 13):
        monthly_chart.append({
            "month": month_names[month - 1],
            "income": monthly_totals[month]["income"],
            "expenses": monthly_totals[month]["expenses"]
        })

    target_amount = 50000.0
    saved_amount = max(monthly_savings, 0)

    progress = (
        min((saved_amount / target_amount) * 100, 100)
        if target_amount > 0 else 0
    )

    return {
        "total_balance": total_balance,
        "monthly_income": monthly_income,
        "monthly_expenses": monthly_expenses,
        "monthly_savings": monthly_savings,
        "savings_goal": {
            "saved_amount": saved_amount,
            "target_amount": target_amount,
            "progress": round(progress, 2)
        },
        "recent_transactions": recent_transactions,
        "monthly_chart": monthly_chart
    }
