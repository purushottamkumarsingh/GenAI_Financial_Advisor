
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database.connection import Base, engine
import app.models

from app.routes import (
    dashboard,
    transactions,
    ai_advisor,
    budgets,
    financial_goals
)


app = FastAPI(
    title="GenAI Financial Advisor",
    description="AI-powered personal finance management application",
    version="1.0.0"
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API Routes
app.include_router(dashboard.router)
app.include_router(transactions.router)
app.include_router(ai_advisor.router)
app.include_router(budgets.router)
app.include_router(financial_goals.router)


# Create Database Tables
Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {
        "message": "Welcome to GenAI Financial Advisor",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/db-check")
def database_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "connected",
            "database": "PostgreSQL"
        }

    except SQLAlchemyError as error:
        return {
            "status": "error",
            "details": str(error)
        }


@app.get("/about")
def about():
    return {
        "project": "GenAI Financial Advisor",
        "backend": "FastAPI",
        "database": "PostgreSQL",
        "frontend": "React + TypeScript"
    }


@app.get("/api")
def api_home():
    return {
        "message": "Financial Advisor API",
        "documentation": "/docs"
    }
