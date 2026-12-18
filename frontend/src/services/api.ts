
const API_BASE_URL =
  "https://genai-financial-advisor-api.onrender.com";

// ==========================================
// TRANSACTION TYPES
// ==========================================

export interface Transaction {
  id: number;
  title: string;
  category: string;
  type: "income" | "expense";
  date: string;
  amount: number;
}

export interface TransactionAPI {
  id: number;
  user_id: number;
  amount: number;
  category: string;
  description: string | null;
  transaction_type: "income" | "expense";
  transaction_date: string;
}

export interface CreateTransaction {
  user_id: number;
  amount: number;
  category: string;
  description: string;
  transaction_type: "income" | "expense";
  transaction_date: string;
}

// ==========================================
// DASHBOARD TYPES
// ==========================================

export interface MonthlyChart {
  month: string;
  income: number;
  expenses: number;
}

export interface SavingsGoal {
  saved_amount: number;
  target_amount: number;
  progress: number;
}

export interface DashboardData {
  total_balance: number;
  monthly_income: number;
  monthly_expenses: number;
  monthly_savings: number;
  savings_goal: SavingsGoal;
  recent_transactions: Transaction[];
  monthly_chart: MonthlyChart[];
}

// ==========================================
// BUDGET TYPES
// ==========================================

export interface Budget {
  id: number;
  category: string;
  monthly_limit: number;
  spent: number;
  remaining: number;
  percentage_used: number;
  status: "within_budget" | "completed" | "exceeded" | string;
}

export interface BudgetResponse {
  month: number;
  year: number;
  total_budget: number;
  total_spent: number;
  budgets: Budget[];
}

export interface CreateBudget {
  user_id: number;
  category: string;
  monthly_limit: number;
  month: number;
  year: number;
}

export interface CreateBudgetResponse {
  message: string;
  budget: {
    id: number;
    user_id: number;
    category: string;
    monthly_limit: number;
    month: number;
    year: number;
  };
}

// ==========================================
// FINANCIAL GOAL TYPES
// ==========================================

export interface FinancialGoal {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  target_amount: number;
  saved_amount: number;
  deadline: string | null;
  created_at: string;
}

export interface CreateFinancialGoal {
  user_id: number;
  title: string;
  description?: string | null;
  target_amount: number;
  saved_amount?: number;
  deadline?: string | null;
}

export interface UpdateFinancialGoal {
  title?: string;
  description?: string | null;
  target_amount?: number;
  saved_amount?: number;
  deadline?: string | null;
}

export interface FinancialGoalSummary {
  total_goals: number;
  total_target_amount: number;
  total_saved_amount: number;
  total_remaining_amount: number;
  overall_progress: number;
}

// ==========================================
// COMMON API ERROR HANDLER
// ==========================================

async function handleResponse<T>(
  response: Response,
  defaultMessage: string
): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(
      errorData?.detail ||
      errorData?.message ||
      `${defaultMessage}. Status: ${response.status}`
    );
  }

  return response.json() as Promise<T>;
}

// ==========================================
// DASHBOARD API
// ==========================================

export async function getDashboard(): Promise<DashboardData> {
  const response = await fetch(
    `${API_BASE_URL}/api/dashboard/`
  );

  return handleResponse<DashboardData>(
    response,
    "Unable to load dashboard data"
  );
}

// ==========================================
// TRANSACTION APIs
// ==========================================

export async function getTransactions(
  userId: number = 1
): Promise<TransactionAPI[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/transactions/?user_id=${userId}`
  );

  return handleResponse<TransactionAPI[]>(
    response,
    "Unable to load transactions"
  );
}

export async function addTransaction(
  transaction: CreateTransaction
): Promise<TransactionAPI> {
  const response = await fetch(
    `${API_BASE_URL}/api/transactions/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(transaction),
    }
  );

  return handleResponse<TransactionAPI>(
    response,
    "Unable to add transaction"
  );
}

export async function deleteTransaction(
  transactionId: number
): Promise<{ message: string }> {
  const response = await fetch(
    `${API_BASE_URL}/api/transactions/${transactionId}`,
    {
      method: "DELETE",
    }
  );

  return handleResponse<{ message: string }>(
    response,
    "Unable to delete transaction"
  );
}

// ==========================================
// BUDGET APIs
// ==========================================

export async function getBudgets(
  userId: number = 1,
  month?: number,
  year?: number
): Promise<BudgetResponse> {
  const params = new URLSearchParams();

  params.append("user_id", String(userId));

  if (month !== undefined) {
    params.append("month", String(month));
  }

  if (year !== undefined) {
    params.append("year", String(year));
  }

  const response = await fetch(
    `${API_BASE_URL}/api/budgets/?${params.toString()}`
  );

  return handleResponse<BudgetResponse>(
    response,
    "Unable to load budgets"
  );
}

export async function addBudget(
  budget: CreateBudget
): Promise<CreateBudgetResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/budgets/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(budget),
    }
  );

  return handleResponse<CreateBudgetResponse>(
    response,
    "Unable to create or update budget"
  );
}

// ==========================================
// FINANCIAL GOALS APIs
// ==========================================

// GET ALL FINANCIAL GOALS

export async function getFinancialGoals(
  userId: number = 1
): Promise<FinancialGoal[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/financial-goals/?user_id=${userId}`
  );

  return handleResponse<FinancialGoal[]>(
    response,
    "Unable to load financial goals"
  );
}

// GET FINANCIAL GOALS SUMMARY

export async function getFinancialGoalsSummary(
  userId: number = 1
): Promise<FinancialGoalSummary> {
  const response = await fetch(
    `${API_BASE_URL}/api/financial-goals/summary?user_id=${userId}`
  );

  return handleResponse<FinancialGoalSummary>(
    response,
    "Unable to load financial goals summary"
  );
}

// CREATE FINANCIAL GOAL

export async function addFinancialGoal(
  goal: CreateFinancialGoal
): Promise<FinancialGoal> {
  const response = await fetch(
    `${API_BASE_URL}/api/financial-goals/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(goal),
    }
  );

  return handleResponse<FinancialGoal>(
    response,
    "Unable to create financial goal"
  );
}

// UPDATE FINANCIAL GOAL

export async function updateFinancialGoal(
  goalId: number,
  goal: UpdateFinancialGoal,
  userId: number = 1
): Promise<FinancialGoal> {
  const response = await fetch(
    `${API_BASE_URL}/api/financial-goals/${goalId}?user_id=${userId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(goal),
    }
  );

  return handleResponse<FinancialGoal>(
    response,
    "Unable to update financial goal"
  );
}

// DELETE FINANCIAL GOAL

export async function deleteFinancialGoal(
  goalId: number,
  userId: number = 1
): Promise<{ message: string }> {
  const response = await fetch(
    `${API_BASE_URL}/api/financial-goals/${goalId}?user_id=${userId}`,
    {
      method: "DELETE",
    }
  );

  return handleResponse<{ message: string }>(
    response,
    "Unable to delete financial goal"
  );
}

// ==========================================
// AI FINANCIAL ADVISOR TYPES
// ==========================================

export interface AIAdvisorResponse {
  message: string;

  financial_summary: {
    month: string;
    total_income: number;
    total_expenses: number;
    monthly_savings: number;
    savings_percentage: number;
    category_wise_expenses: Record<string, number>;
    number_of_transactions: number;
  };

  ai_insights: string;
}

// ==========================================
// GEMINI AI FINANCIAL INSIGHTS
// ==========================================

export async function getAIInsights(
  userId: number = 1
): Promise<AIAdvisorResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/ai-advisor/insights?user_id=${userId}`
  );

  return handleResponse<AIAdvisorResponse>(
    response,
    "Unable to generate AI financial insights"
  );
}
