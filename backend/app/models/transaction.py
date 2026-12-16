
from sqlalchemy import Column, Integer, String, Numeric, Date, ForeignKey
from app.database.connection import Base


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    amount = Column(Numeric(12, 2), nullable=False)

    category = Column(String(100), nullable=False)

    description = Column(String(500), nullable=True)

    transaction_type = Column(String(20), nullable=False)

    transaction_date = Column(Date, nullable=False)
