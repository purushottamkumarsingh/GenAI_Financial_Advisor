
from datetime import date
from decimal import Decimal
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.transaction import Transaction
from app.services.gemini_service import generate_ai_response


router = APIRouter(
    prefix="/api/ai-advisor",
    tags=["AI Financial Advisor"]
)


@router.get("/insights")
def get_ai_insights(
    user_id: int = Query(default=1),
    db: Session = Depends(get_db)
):
    try:
        # Get the current month and year
        today = date.today()
        current_month = today.month
        current_year = today.year

        # Fetch this user's transactions for the current month
        transactions = (
            db.query(Transaction)
            .filter(
                Transaction.user_id == user_id,
                Transaction.transaction_date >= date(
                    current_year, current_month, 1
                ),
                Transaction.transaction_date < (
                    date(current_year + 1, 1, 1)
                    if current_month == 12
                    else date(current_year, current_month + 1, 1)
                )
            )
            .order_by(Transaction.transaction_date.desc())
            .all()
        )

        # Initialize financial totals
        total_income = Decimal("0.00")
        total_expenses = Decimal("0.00")

        # Store category totals using normalized category names
        category_expenses = defaultdict(
            lambda: Decimal("0.00")
        )

        for transaction in transactions:
            amount = Decimal(str(transaction.amount or 0))

            transaction_type = (
                transaction.transaction_type or ""
            ).strip().lower()

            if transaction_type == "income":
                total_income += amount

            elif transaction_type == "expense":
                total_expenses += amount

                # Normalize category names
                raw_category = (
                    transaction.category or "Uncategorized"
                ).strip()

                if not raw_category:
                    raw_category = "Uncategorized"

                normalized_category = raw_category.casefold()

                # Use a clean display name
                display_category = raw_category.title()

                category_expenses[normalized_category] += amount

        # Create the final category-wise expense dictionary
        category_wise_expenses = {}

        for normalized_name, amount in category_expenses.items():
            matching_transactions = [
                transaction.category.strip()
                for transaction in transactions
                if (
                    (transaction.transaction_type or "").strip().lower()
                    == "expense"
                    and (transaction.category or "Uncategorized").strip().casefold()
                    == normalized_name
                )
            ]

            display_name = (
                matching_transactions[0].title()
                if matching_transactions
                else normalized_name.title()
            )

            category_wise_expenses[display_name] = float(amount)

        # Calculate savings
        monthly_savings = total_income - total_expenses

        # Calculate savings percentage
        if total_income > 0:
            savings_percentage = (
                monthly_savings / total_income
            ) * Decimal("100")
        else:
            savings_percentage = Decimal("0.00")

        # Prepare financial summary
        financial_summary = {
            "month": today.strftime("%B %Y"),
            "total_income": float(total_income),
            "total_expenses": float(total_expenses),
            "monthly_savings": float(monthly_savings),
            "savings_percentage": round(
                float(savings_percentage), 2
            ),
            "category_wise_expenses": category_wise_expenses,
            "number_of_transactions": len(transactions)
        }

        # Prepare category information for Gemini
        category_details = "\n".join(
            [
                f"- {category}: ₹{amount:,.2f}"
                for category, amount in category_wise_expenses.items()
            ]
        )

        if not category_details:
            category_details = "No expenses recorded this month."

        # Create the Gemini AI prompt
        prompt = f"""
You are an intelligent personal financial advisor.

Analyze the user's actual financial data and provide
personalized financial insights.

FINANCIAL SUMMARY:

Month: {financial_summary['month']}
Total Income: ₹{total_income:,.2f}
Total Expenses: ₹{total_expenses:,.2f}
Monthly Savings: ₹{monthly_savings:,.2f}
Savings Percentage: {savings_percentage:.2f}%
Total Transactions: {len(transactions)}

CATEGORY-WISE EXPENSES:
{category_details}

INSTRUCTIONS:

1. Explain the user's current financial situation.
2. Analyze their spending habits.
3. Identify their highest expense categories.
4. Provide five practical money-saving suggestions.
5. Evaluate their savings health.
6. Create an action plan for the next month.
7. Mention missing expense records if the data suggests
   that common expenses may not have been tracked.
8. Use the Indian Rupee symbol (₹).
9. Use simple, professional English.
10. Use Markdown headings, bold text, and bullet points.
11. Do not invent financial information.
12. Do not guarantee investment returns.
13. Clearly explain that the analysis is educational
    and informational, not professional financial advice.

Important:
Treat categories that differ only by capitalization or
surrounding spaces as the same category.

Make the analysis clear, useful, and personalized.
"""

        # Generate AI analysis using Gemini
        ai_insights = generate_ai_response(prompt)

        return {
            "message": "AI financial analysis generated successfully",
            "financial_summary": financial_summary,
            "ai_insights": ai_insights
        }

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"AI financial analysis failed: {str(error)}"
        )
