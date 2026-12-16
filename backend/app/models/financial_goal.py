
from sqlalchemy import (
    Column,
    Integer,
    String,
    Numeric,
    Date,
    DateTime,
    ForeignKey,
    func,
)

from app.database.connection import Base


class FinancialGoal(Base):
    __tablename__ = "financial_goals"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    title = Column(
        String(150),
        nullable=False
    )

    description = Column(
        String(500),
        nullable=True
    )

    target_amount = Column(
        Numeric(12, 2),
        nullable=False
    )

    saved_amount = Column(
        Numeric(12, 2),
        nullable=False,
        default=0
    )

    deadline = Column(
        Date,
        nullable=True
    )

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False
    )
