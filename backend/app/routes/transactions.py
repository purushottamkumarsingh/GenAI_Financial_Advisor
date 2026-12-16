
from datetime import date
from decimal import Decimal
from typing import Optional, Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.transaction import Transaction
from app.models.user import User

router = APIRouter(
    prefix="/api/transactions",
    tags=["Transactions"]
)


# Request model
class TransactionCreate(BaseModel):
    user_id: int = 1
    amount: Decimal = Field(gt=0)
    category: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None
    transaction_type: Literal["income", "expense"]
    transaction_date: date


# Create transaction
@router.post("/")
def create_transaction(
    transaction_data: TransactionCreate,
    db: Session = Depends(get_db)
):
    # Check whether user exists
    user = db.query(User).filter(
        User.id == transaction_data.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found. Create a user first."
        )

    new_transaction = Transaction(
        user_id=transaction_data.user_id,
        amount=transaction_data.amount,
        category=transaction_data.category,
        description=transaction_data.description,
        transaction_type=transaction_data.transaction_type,
        transaction_date=transaction_data.transaction_date
    )

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    return {
        "message": "Transaction added successfully",
        "transaction": {
            "id": new_transaction.id,
            "user_id": new_transaction.user_id,
            "amount": float(new_transaction.amount),
            "category": new_transaction.category,
            "description": new_transaction.description,
            "transaction_type": new_transaction.transaction_type,
            "transaction_date": new_transaction.transaction_date.isoformat()
        }
    }


# Get all transactions
@router.get("/")
def get_transactions(
    user_id: int = 1,
    db: Session = Depends(get_db)
):
    transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .order_by(Transaction.transaction_date.desc())
        .all()
    )

    return [
        {
            "id": item.id,
            "user_id": item.user_id,
            "amount": float(item.amount),
            "category": item.category,
            "description": item.description,
            "transaction_type": item.transaction_type,
            "transaction_date": item.transaction_date.isoformat()
        }
        for item in transactions
    ]


# Get one transaction
@router.get("/{transaction_id}")
def get_transaction(
    transaction_id: int,
    db: Session = Depends(get_db)
):
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id
    ).first()

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    return {
        "id": transaction.id,
        "user_id": transaction.user_id,
        "amount": float(transaction.amount),
        "category": transaction.category,
        "description": transaction.description,
        "transaction_type": transaction.transaction_type,
        "transaction_date": transaction.transaction_date.isoformat()
    }


# Delete transaction
@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db)
):
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id
    ).first()

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    db.delete(transaction)
    db.commit()

    return {
        "message": "Transaction deleted successfully"
    }
