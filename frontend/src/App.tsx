import { lazy, Suspense, useEffect, useState } from "react";

const ReactMarkdown = lazy(() => import("react-markdown"));

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Target,
  BrainCircuit,
  Settings,
  Bell,
  Search,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  Menu,
  X,
  Trash2,
  Plus,
  RefreshCw,
  Sparkles,
  AlertTriangle,
  Calendar,
} from "lucide-react";

const DashboardChart = lazy(() => import("./components/DashboardChart"));

import "./App.css";

import {
  getDashboard,
  getTransactions,
  addTransaction,
  deleteTransaction,
  getAIInsights,
  getBudgets,
  addBudget,
  type DashboardData,
  type TransactionAPI,
  type AIAdvisorResponse,
  type Budget,
  type BudgetResponse,
} from "./services/api";

// ==========================================
// NAVIGATION
// ==========================================

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Transactions", icon: ArrowLeftRight },
  { label: "Budgets", icon: Wallet },
  { label: "Financial Goals", icon: Target },
  { label: "AI Advisor", icon: BrainCircuit },
  { label: "Settings", icon: Settings },
];

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getLocalDate() {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function normalizeCategories(
  categories: Record<string, number>
): Record<string, number> {
  return Object.entries(categories).reduce(
    (result, [category, amount]) => {
      const normalizedName = category.trim().toLowerCase();

      if (!normalizedName) return result;

      const formattedName =
        normalizedName.charAt(0).toUpperCase() +
        normalizedName.slice(1);

      result[formattedName] =
        (result[formattedName] || 0) + Number(amount);

      return result;
    },
    {} as Record<string, number>
  );
}

// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {
  const today = new Date();

  const [activePage, setActivePage] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [dashboard, setDashboard] =
    useState<DashboardData | null>(null);

  const [transactions, setTransactions] =
    useState<TransactionAPI[]>([]);

  const [loading, setLoading] = useState(true);
  const [transactionsLoading, setTransactionsLoading] =
    useState(false);

  const [error, setError] = useState("");
  const [transactionError, setTransactionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // AI Advisor state

  const [aiData, setAiData] =
    useState<AIAdvisorResponse | null>(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  // Transaction form

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    user_id: 1,
    amount: "",
    category: "",
    description: "",
    transaction_type: "expense" as "income" | "expense",
    transaction_date: getLocalDate(),
  });

  // ==========================================
  // BUDGET STATE
  // ==========================================

  const [budgets, setBudgets] =
    useState<BudgetResponse | null>(null);

  const [budgetLoading, setBudgetLoading] = useState(false);
  const [budgetError, setBudgetError] = useState("");
  const [budgetSuccess, setBudgetSuccess] = useState("");
  const [budgetSubmitting, setBudgetSubmitting] = useState(false);
  const [showBudgetForm, setShowBudgetForm] = useState(false);

  const [budgetMonth, setBudgetMonth] =
    useState(today.getMonth() + 1);

  const [budgetYear, setBudgetYear] =
    useState(today.getFullYear());

  const [budgetForm, setBudgetForm] = useState({
    category: "",
    monthly_limit: "",
  });

  // ==========================================
  // LOAD DASHBOARD
  // ==========================================

  async function loadDashboard() {
    try {
      setError("");

      const data = await getDashboard();
      setDashboard(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard"
      );
    }
  }

  // ==========================================
  // LOAD TRANSACTIONS
  // ==========================================

  async function loadTransactions() {
    try {
      setTransactionsLoading(true);
      setTransactionError("");

      const data = await getTransactions(1);
      setTransactions(data);
    } catch (err) {
      setTransactionError(
        err instanceof Error
          ? err.message
          : "Unable to load transactions"
      );
    } finally {
      setTransactionsLoading(false);
    }
  }

  // ==========================================
  // LOAD AI INSIGHTS
  // ==========================================

  async function loadAIInsights() {
    try {
      setAiLoading(true);
      setAiError("");

      const data = await getAIInsights(1);
      setAiData(data);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Unable to generate AI insights"
      );
    } finally {
      setAiLoading(false);
    }
  }

  // ==========================================
  // LOAD BUDGETS
  // ==========================================

  async function loadBudgets(
    month: number = budgetMonth,
    year: number = budgetYear
  ) {
    try {
      setBudgetLoading(true);
      setBudgetError("");

      const data = await getBudgets(1, month, year);

      setBudgets(data);
    } catch (err) {
      setBudgetError(
        err instanceof Error
          ? err.message
          : "Unable to load budgets"
      );
    } finally {
      setBudgetLoading(false);
    }
  }

  // ==========================================
  // INITIALIZE APPLICATION
  // ==========================================

  useEffect(() => {
    async function initializeDashboard() {
      setLoading(true);
      await loadDashboard();
      setLoading(false);
    }

    initializeDashboard();
  }, []);

  useEffect(() => {
    if (activePage === "Transactions") {
      loadTransactions();
    }

    if (activePage === "Budgets") {
      loadBudgets();
    }
  }, [activePage]);

  // ==========================================
  // TRANSACTION FORM INPUT
  // ==========================================

  function handleInputChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // ==========================================
  // ADD TRANSACTION
  // ==========================================

  async function handleAddTransaction(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setSubmitting(true);
      setTransactionError("");
      setSuccessMessage("");

      await addTransaction({
        user_id: 1,
        amount: Number(formData.amount),
        category: formData.category.trim(),
        description: formData.description.trim(),
        transaction_type: formData.transaction_type,
        transaction_date: formData.transaction_date,
      });

      setSuccessMessage("Transaction added successfully!");

      setFormData({
        user_id: 1,
        amount: "",
        category: "",
        description: "",
        transaction_type: "expense",
        transaction_date: getLocalDate(),
      });

      setShowForm(false);

      await Promise.all([
        loadTransactions(),
        loadDashboard(),
      ]);

      if (aiData) {
        await loadAIInsights();
      }

      if (activePage === "Budgets") {
        await loadBudgets();
      }
    } catch (err) {
      setTransactionError(
        err instanceof Error
          ? err.message
          : "Unable to add transaction"
      );
    } finally {
      setSubmitting(false);
    }
  }

  // ==========================================
  // DELETE TRANSACTION
  // ==========================================

  async function handleDeleteTransaction(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    try {
      setTransactionError("");
      setSuccessMessage("");

      await deleteTransaction(id);

      setSuccessMessage("Transaction deleted successfully!");

      await Promise.all([
        loadTransactions(),
        loadDashboard(),
      ]);

      if (aiData) {
        await loadAIInsights();
      }
    } catch (err) {
      setTransactionError(
        err instanceof Error
          ? err.message
          : "Unable to delete transaction"
      );
    }
  }

  // ==========================================
  // ADD OR UPDATE BUDGET
  // ==========================================

  async function handleAddBudget(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setBudgetSubmitting(true);
      setBudgetError("");
      setBudgetSuccess("");

      await addBudget({
        user_id: 1,
        category: budgetForm.category.trim(),
        monthly_limit: Number(budgetForm.monthly_limit),
        month: budgetMonth,
        year: budgetYear,
      });

      setBudgetSuccess(
        "Budget saved successfully!"
      );

      setBudgetForm({
        category: "",
        monthly_limit: "",
      });

      setShowBudgetForm(false);

      await loadBudgets(budgetMonth, budgetYear);
    } catch (err) {
      setBudgetError(
        err instanceof Error
          ? err.message
          : "Unable to save budget"
      );
    } finally {
      setBudgetSubmitting(false);
    }
  }

  // ==========================================
  // CHANGE BUDGET MONTH
  // ==========================================

  function handleBudgetMonthChange(value: string) {
    const month = Number(value);

    setBudgetMonth(month);
    setBudgetSuccess("");
    loadBudgets(month, budgetYear);
  }

  function handleBudgetYearChange(value: string) {
    const year = Number(value);

    setBudgetYear(year);
    setBudgetSuccess("");
    loadBudgets(budgetMonth, year);
  }

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="loading-screen">
        <BrainCircuit size={40} />
        <h2>Loading Financial Dashboard...</h2>
        <p>Connecting to your financial database.</p>
      </div>
    );
  }

  // ==========================================
  // ERROR SCREEN
  // ==========================================

  if (error || !dashboard) {
    return (
      <div className="loading-screen">
        <h2>Unable to load dashboard</h2>
        <p>{error || "No dashboard data received."}</p>

        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="app-container">

      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${
          mobileMenu ? "sidebar-open" : ""
        }`}
      >
        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={24} />
          </div>

          <div>
            <h2>FinAdvisor</h2>
            <span>SMART FINANCE</span>
          </div>

          <button
            className="close-menu"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-heading">MENU</p>

          <nav>
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.label}
                  className={`nav-item ${
                    activePage === item.label ? "active" : ""
                  }`}
                  onClick={() => {
                    setActivePage(item.label);
                    setMobileMenu(false);
                    setSuccessMessage("");
                    setTransactionError("");
                  }}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-ai-card">
          <BrainCircuit size={23} />
          <h3>AI Financial Advisor</h3>

          <p>
            Get intelligent insights about your money.
          </p>

          <button
            onClick={() => setActivePage("AI Advisor")}
          >
            Explore AI
            <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="profile">
          <div className="profile-avatar">PK</div>

          <div>
            <h4>My Account</h4>
            <span>Personal Finance</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOP BAR */}

        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <h1>
                {activePage === "Overview"
                  ? "Financial Overview"
                  : activePage}
              </h1>

              <p>
                Welcome back! Here's your financial summary.
              </p>
            </div>
          </div>

          <div className="topbar-actions">
            <button className="icon-button" title="Search">
              <Search size={19} />
            </button>

            <button className="icon-button" title="Notifications">
              <Bell size={19} />
            </button>

            <div className="topbar-avatar">PK</div>
          </div>
        </header>

        {/* ======================================
            OVERVIEW PAGE
        ====================================== */}

        {activePage === "Overview" && (
          <>
            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Balance</span>
                  <div className="stat-icon purple">
                    <Wallet size={21} />
                  </div>
                </div>

                <h2>{formatMoney(dashboard.total_balance)}</h2>

                <p className="stat-positive">
                  <TrendingUp size={15} />
                  Your current balance
                </p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Monthly Income</span>
                  <div className="stat-icon green">
                    <TrendingUp size={21} />
                  </div>
                </div>

                <h2>{formatMoney(dashboard.monthly_income)}</h2>

                <p className="stat-positive">
                  <ArrowUpRight size={15} />
                  Total income this month
                </p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Monthly Expenses</span>
                  <div className="stat-icon orange">
                    <TrendingDown size={21} />
                  </div>
                </div>

                <h2>{formatMoney(dashboard.monthly_expenses)}</h2>

                <p className="stat-negative">
                  <ArrowDownRight size={15} />
                  Total spending this month
                </p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Monthly Savings</span>
                  <div className="stat-icon blue">
                    <IndianRupee size={21} />
                  </div>
                </div>

                <h2>{formatMoney(dashboard.monthly_savings)}</h2>

                <p className="stat-positive">
                  <TrendingUp size={15} />
                  Income minus expenses
                </p>
              </div>

            </section>

            <section className="dashboard-grid">

              <div className="panel chart-panel">
                <div className="panel-header">
                  <div>
                    <h3>Income vs Expenses</h3>
                    <p>Monthly financial activity</p>
                  </div>

                  <span className="chart-period">Monthly</span>
                </div>

                <div className="chart-container">
                  <Suspense
                    fallback={
                      <div className="chart-loading">
                        Loading financial chart...
                      </div>
                    }
                  >
                    <DashboardChart data={dashboard.monthly_chart} />
                  </Suspense>
                </div>
              </div>

              <div className="panel savings-panel">
                <div className="panel-header">
                  <div>
                    <h3>Financial Goal</h3>
                    <p>Your savings progress</p>
                  </div>

                  <Target size={21} />
                </div>

                <div
                  className="goal-circle"
                  style={{
                    background: `conic-gradient(
                      #7658e8 ${
                        Math.min(
                          dashboard.savings_goal.progress,
                          100
                        ) * 3.6
                      }deg,
                      #eeeafc 0deg
                    )`,
                  }}
                >
                  <div className="goal-inner">
                    <h2>{dashboard.savings_goal.progress}%</h2>
                    <span>Completed</span>
                  </div>
                </div>

                <div className="goal-details">
                  <div>
                    <span>Accumulated savings</span>
                    <strong>
                      {formatMoney(
                        dashboard.savings_goal.saved_amount
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Goal target</span>
                    <strong>
                      {formatMoney(
                        dashboard.savings_goal.target_amount
                      )}
                    </strong>
                  </div>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${
                        Math.min(
                          dashboard.savings_goal.progress,
                          100
                        )
                      }%`,
                    }}
                  />
                </div>
              </div>

            </section>

            <section className="panel transactions-panel">
              <div className="panel-header">
                <div>
                  <h3>Recent Transactions</h3>
                  <p>Your latest financial activities</p>
                </div>

                <button
                  className="view-all"
                  onClick={() => setActivePage("Transactions")}
                >
                  View All
                  <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="transaction-list">
                {dashboard.recent_transactions.length === 0 ? (
                  <p>No transactions available.</p>
                ) : (
                  dashboard.recent_transactions.map(
                    (transaction) => (
                      <div
                        className="transaction-row"
                        key={transaction.id}
                      >
                        <div
                          className={`transaction-icon ${transaction.type}`}
                        >
                          {transaction.type === "income" ? (
                            <TrendingUp size={19} />
                          ) : (
                            <TrendingDown size={19} />
                          )}
                        </div>

                        <div className="transaction-info">
                          <h4>{transaction.title}</h4>
                          <span>{transaction.category}</span>
                        </div>

                        <span className="transaction-date">
                          {transaction.date}
                        </span>

                        <strong
                          className={
                            transaction.type === "income"
                              ? "income-amount"
                              : "expense-amount"
                          }
                        >
                          {transaction.type === "income" ? "+" : "-"}
                          {formatMoney(transaction.amount)}
                        </strong>
                      </div>
                    )
                  )
                )}
              </div>
            </section>

            <section className="ai-insight-panel">
              <div className="ai-insight-icon">
                <BrainCircuit size={25} />
              </div>

              <div>
                <h3>Your AI Financial Assistant</h3>

                <p>
                  Your current monthly savings are{" "}
                  {formatMoney(dashboard.monthly_savings)}.
                  Keep tracking your expenses to improve
                  your financial health.
                </p>
              </div>

              <button
                onClick={() => setActivePage("AI Advisor")}
              >
                Explore Insights
                <ArrowUpRight size={16} />
              </button>
            </section>
          </>
        )}

        {/* ======================================
            TRANSACTIONS PAGE
        ====================================== */}

        {activePage === "Transactions" && (
          <section className="panel transactions-panel">

            <div className="panel-header">
              <div>
                <h3>Transaction Management</h3>
                <p>Manage your income and expenses</p>
              </div>

              <button
                className="view-all"
                onClick={() => {
                  setShowForm((previous) => !previous);
                  setSuccessMessage("");
                  setTransactionError("");
                }}
              >
                <Plus size={16} />
                {showForm ? "Close Form" : "Add Transaction"}
              </button>
            </div>

            {successMessage && (
              <p style={{ color: "green", margin: "15px 0" }}>
                {successMessage}
              </p>
            )}

            {transactionError && (
              <p style={{ color: "red", margin: "15px 0" }}>
                {transactionError}
              </p>
            )}

            {showForm && (
              <form
                onSubmit={handleAddTransaction}
                style={formContainerStyle}
              >
                <div>
                  <label>Transaction Type</label>

                  <select
                    name="transaction_type"
                    value={formData.transaction_type}
                    onChange={handleInputChange}
                    required
                    style={fieldStyle}
                  >
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>

                <div>
                  <label>Amount (₹)</label>

                  <input
                    type="number"
                    name="amount"
                    placeholder="Enter amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    min="0.01"
                    step="0.01"
                    required
                    style={fieldStyle}
                  />
                </div>

                <div>
                  <label>Category</label>

                  <input
                    type="text"
                    name="category"
                    placeholder="e.g. Salary, Food, Rent"
                    value={formData.category}
                    onChange={handleInputChange}
                    maxLength={100}
                    required
                    style={fieldStyle}
                  />
                </div>

                <div>
                  <label>Date</label>

                  <input
                    type="date"
                    name="transaction_date"
                    value={formData.transaction_date}
                    onChange={handleInputChange}
                    required
                    style={fieldStyle}
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label>Description</label>

                  <textarea
                    name="description"
                    placeholder="Enter transaction description"
                    value={formData.description}
                    onChange={handleInputChange}
                    style={{
                      ...fieldStyle,
                      minHeight: "75px",
                    }}
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <button
                    type="submit"
                    disabled={submitting}
                    style={primaryButtonStyle}
                  >
                    {submitting ? "Saving..." : "Save Transaction"}
                  </button>
                </div>
              </form>
            )}

            <div className="transaction-list">
              <h3 style={{ margin: "20px 0" }}>
                Transaction History
              </h3>

              {transactionsLoading ? (
                <p>Loading transactions...</p>
              ) : transactions.length === 0 ? (
                <p>
                  No transactions found. Add your first transaction.
                </p>
              ) : (
                transactions.map((transaction) => (
                  <div
                    className="transaction-row"
                    key={transaction.id}
                  >
                    <div
                      className={`transaction-icon ${transaction.transaction_type}`}
                    >
                      {transaction.transaction_type === "income" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="transaction-info">
                      <h4>{transaction.category}</h4>

                      <span>
                        {transaction.description ||
                          transaction.category}
                      </span>
                    </div>

                    <span className="transaction-date">
                      {transaction.transaction_date}
                    </span>

                    <strong
                      className={
                        transaction.transaction_type === "income"
                          ? "income-amount"
                          : "expense-amount"
                      }
                    >
                      {transaction.transaction_type === "income"
                        ? "+"
                        : "-"}
                      {formatMoney(transaction.amount)}
                    </strong>

                    <button
                      type="button"
                      title="Delete transaction"
                      onClick={() =>
                        handleDeleteTransaction(transaction.id)
                      }
                      style={deleteButtonStyle}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* ======================================
            BUDGET MANAGEMENT PAGE
        ====================================== */}

        {activePage === "Budgets" && (
          <section className="budget-page">

            <div className="panel">
              <div className="panel-header">
                <div>
                  <h3>Monthly Budget Management</h3>
                  <p>
                    Plan your spending and monitor your financial limits.
                  </p>
                </div>

                <button
                  className="view-all"
                  onClick={() => loadBudgets()}
                  disabled={budgetLoading}
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>

              {/* MONTH AND YEAR FILTER */}

              <div style={filterContainerStyle}>
                <div>
                  <label>
                    <Calendar size={15} /> Select Month
                  </label>

                  <select
                    value={budgetMonth}
                    onChange={(event) =>
                      handleBudgetMonthChange(event.target.value)
                    }
                    style={fieldStyle}
                  >
                    {[
                      "January",
                      "February",
                      "March",
                      "April",
                      "May",
                      "June",
                      "July",
                      "August",
                      "September",
                      "October",
                      "November",
                      "December",
                    ].map((month, index) => (
                      <option
                        key={month}
                        value={index + 1}
                      >
                        {month}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label>
                    <Calendar size={15} /> Select Year
                  </label>

                  <select
                    value={budgetYear}
                    onChange={(event) =>
                      handleBudgetYearChange(event.target.value)
                    }
                    style={fieldStyle}
                  >
                    {[2025, 2026, 2027, 2028, 2029, 2030].map(
                      (year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <button
                  style={primaryButtonStyle}
                  onClick={() => {
                    setShowBudgetForm((previous) => !previous);
                    setBudgetError("");
                    setBudgetSuccess("");
                  }}
                >
                  <Plus size={17} />
                  {showBudgetForm ? "Close Form" : "Add Budget"}
                </button>
              </div>

              {/* BUDGET FORM */}

              {showBudgetForm && (
                <form
                  onSubmit={handleAddBudget}
                  style={formContainerStyle}
                >
                  <div>
                    <label>Expense Category</label>

                    <input
                      type="text"
                      placeholder="e.g. Food, Travel, Shopping"
                      value={budgetForm.category}
                      onChange={(event) =>
                        setBudgetForm((previous) => ({
                          ...previous,
                          category: event.target.value,
                        }))
                      }
                      maxLength={100}
                      required
                      style={fieldStyle}
                    />
                  </div>

                  <div>
                    <label>Monthly Budget Limit (₹)</label>

                    <input
                      type="number"
                      placeholder="Enter budget amount"
                      value={budgetForm.monthly_limit}
                      onChange={(event) =>
                        setBudgetForm((previous) => ({
                          ...previous,
                          monthly_limit: event.target.value,
                        }))
                      }
                      min="0.01"
                      step="0.01"
                      required
                      style={fieldStyle}
                    />
                  </div>

                  <div style={{ gridColumn: "1 / -1" }}>
                    <p style={{ color: "#64748b", fontSize: "13px" }}>
                      Budget period: {budgetMonth}/{budgetYear}
                    </p>

                    <button
                      type="submit"
                      disabled={budgetSubmitting}
                      style={primaryButtonStyle}
                    >
                      {budgetSubmitting
                        ? "Saving Budget..."
                        : "Save Monthly Budget"}
                    </button>
                  </div>
                </form>
              )}

              {budgetSuccess && (
                <p style={successMessageStyle}>
                  {budgetSuccess}
                </p>
              )}

              {budgetError && (
                <p style={errorMessageStyle}>
                  {budgetError}
                </p>
              )}
            </div>

            {/* BUDGET LOADING */}

            {budgetLoading && (
              <div className="panel">
                <p>Loading your monthly budgets...</p>
              </div>
            )}

            {/* BUDGET SUMMARY */}

            {!budgetLoading && budgets && (
              <>
                <section className="stats-grid">

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Total Budget</span>
                      <div className="stat-icon purple">
                        <Wallet size={21} />
                      </div>
                    </div>

                    <h2>{formatMoney(budgets.total_budget)}</h2>

                    <p>Combined category limits</p>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Total Spent</span>
                      <div className="stat-icon orange">
                        <TrendingDown size={21} />
                      </div>
                    </div>

                    <h2>{formatMoney(budgets.total_spent)}</h2>

                    <p>Actual recorded expenses</p>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Remaining Budget</span>
                      <div className="stat-icon green">
                        <IndianRupee size={21} />
                      </div>
                    </div>

                    <h2
                      style={{
                        color:
                          budgets.total_budget - budgets.total_spent < 0
                            ? "#dc2626"
                            : "#16a34a",
                      }}
                    >
                      {formatMoney(
                        budgets.total_budget - budgets.total_spent
                      )}
                    </h2>

                    <p>Budget minus spending</p>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Categories</span>
                      <div className="stat-icon blue">
                        <Target size={21} />
                      </div>
                    </div>

                    <h2>{budgets.budgets.length}</h2>

                    <p>Active category budgets</p>
                  </div>

                </section>

                {/* CATEGORY BUDGETS */}

                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <h3>Category-wise Budgets</h3>
                      <p>
                        Spending progress for{" "}
                        {new Date(
                          budgets.year,
                          budgets.month - 1
                        ).toLocaleString("en-IN", {
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  {budgets.budgets.length === 0 ? (
                    <div className="ai-empty-state">
                      <Wallet size={35} />
                      <h3>No budgets found</h3>
                      <p>
                        Add your first category budget to start
                        tracking your spending.
                      </p>
                    </div>
                  ) : (
                    <div className="budget-list">
                      {budgets.budgets.map((budget: Budget) => {
                        const exceeded =
                          budget.status === "exceeded";

                        const percentage = Math.min(
                          budget.percentage_used,
                          100
                        );

                        return (
                          <div
                            key={budget.id}
                            className="budget-card"
                          >
                            <div className="budget-card-header">
                              <div>
                                <h3>{budget.category}</h3>
                                <p>
                                  Budget:{" "}
                                  {formatMoney(budget.monthly_limit)}
                                </p>
                              </div>

                              <span
                                style={{
                                  ...statusBadgeStyle,
                                  background: exceeded
                                    ? "#fee2e2"
                                    : budget.status === "completed"
                                      ? "#fef3c7"
                                      : "#dcfce7",
                                  color: exceeded
                                    ? "#b91c1c"
                                    : budget.status === "completed"
                                      ? "#92400e"
                                      : "#166534",
                                }}
                              >
                                {exceeded
                                  ? "Exceeded"
                                  : budget.status === "completed"
                                    ? "Fully Used"
                                    : "Within Budget"}
                              </span>
                            </div>

                            <div className="budget-numbers">
                              <div>
                                <span>Spent</span>
                                <strong>
                                  {formatMoney(budget.spent)}
                                </strong>
                              </div>

                              <div>
                                <span>
                                  {budget.remaining < 0
                                    ? "Overspent"
                                    : "Remaining"}
                                </span>

                                <strong
                                  style={{
                                    color:
                                      budget.remaining < 0
                                        ? "#dc2626"
                                        : "#16a34a",
                                  }}
                                >
                                  {formatMoney(
                                    Math.abs(budget.remaining)
                                  )}
                                </strong>
                              </div>

                              <div>
                                <span>Used</span>
                                <strong>
                                  {budget.percentage_used.toFixed(2)}%
                                </strong>
                              </div>
                            </div>

                            <div className="budget-progress-track">
                              <div
                                className="budget-progress-fill"
                                style={{
                                  width: `${percentage}%`,
                                  background: exceeded
                                    ? "#dc6262"
                                    : "#7658e8",
                                }}
                              />
                            </div>

                            {exceeded && (
                              <div className="budget-alert">
                                <AlertTriangle size={16} />
                                You exceeded this budget by{" "}
                                {formatMoney(
                                  Math.abs(budget.remaining)
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}

            {!budgetLoading && budgetError && !budgets && (
              <div className="panel">
                <p style={errorMessageStyle}>{budgetError}</p>

                <button
                  style={primaryButtonStyle}
                  onClick={() => loadBudgets()}
                >
                  Try Again
                </button>
              </div>
            )}

          </section>
        )}

        {/* ======================================
            AI ADVISOR PAGE
        ====================================== */}

        {activePage === "AI Advisor" && (
          <section className="ai-advisor-page">

            <div className="panel ai-welcome-panel">
              <div className="ai-welcome-header">
                <div className="ai-insight-icon">
                  <BrainCircuit size={30} />
                </div>

                <div>
                  <h2>Your AI Financial Advisor</h2>
                  <p>
                    Intelligent financial analysis powered by Gemini AI
                  </p>
                </div>
              </div>

              <p className="ai-welcome-description">
                Your personal AI assistant analyzes your income,
                expenses and savings. Get insights into your
                spending habits, practical saving suggestions
                and a personalized financial action plan.
              </p>

              <button
                onClick={loadAIInsights}
                disabled={aiLoading}
                style={{
                  ...primaryButtonStyle,
                  display: "flex",
                  alignItems: "center",
                  gap: "9px",
                  marginTop: "18px",
                  opacity: aiLoading ? 0.7 : 1,
                }}
              >
                {aiLoading ? (
                  <RefreshCw size={18} />
                ) : (
                  <Sparkles size={18} />
                )}

                {aiLoading
                  ? "Analyzing Your Finances..."
                  : aiData
                    ? "Refresh AI Analysis"
                    : "Generate AI Insights"}
              </button>

              {aiLoading && (
                <p className="ai-loading-message">
                  Gemini is analyzing your financial transactions.
                  Please wait...
                </p>
              )}

              {aiError && (
                <div className="ai-error-message">
                  <strong>Unable to generate analysis</strong>
                  <p>{aiError}</p>
                  <button onClick={loadAIInsights}>
                    Try Again
                  </button>
                </div>
              )}
            </div>

            {aiLoading && !aiData && (
              <div className="panel ai-empty-state">
                <BrainCircuit size={38} />
                <h3>Analyzing your financial data</h3>
                <p>
                  Please wait while Gemini prepares your
                  personalized financial report.
                </p>
              </div>
            )}

            {!aiData && !aiLoading && !aiError && (
              <div className="panel ai-empty-state">
                <Sparkles size={38} />
                <h3>Your financial insights are waiting</h3>
                <p>
                  Generate your first AI financial report to
                  understand your spending habits and savings.
                </p>
              </div>
            )}

            {aiData && (
              <>
                <section className="stats-grid">

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Monthly Income</span>
                      <div className="stat-icon green">
                        <TrendingUp size={21} />
                      </div>
                    </div>

                    <h2>
                      {formatMoney(
                        aiData.financial_summary.total_income
                      )}
                    </h2>

                    <p className="stat-positive">
                      Total income this month
                    </p>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Monthly Expenses</span>
                      <div className="stat-icon orange">
                        <TrendingDown size={21} />
                      </div>
                    </div>

                    <h2>
                      {formatMoney(
                        aiData.financial_summary.total_expenses
                      )}
                    </h2>

                    <p className="stat-negative">
                      Total spending this month
                    </p>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Monthly Savings</span>
                      <div className="stat-icon blue">
                        <IndianRupee size={21} />
                      </div>
                    </div>

                    <h2>
                      {formatMoney(
                        aiData.financial_summary.monthly_savings
                      )}
                    </h2>

                    <p className="stat-positive">
                      Income minus expenses
                    </p>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Savings Rate</span>
                      <div className="stat-icon purple">
                        <Target size={21} />
                      </div>
                    </div>

                    <h2>
                      {aiData.financial_summary.savings_percentage.toFixed(2)}%
                    </h2>

                    <p className="stat-positive">
                      Percentage of income saved
                    </p>
                  </div>

                </section>

                <div className="panel ai-category-panel">
                  <div className="panel-header">
                    <div>
                      <h3>Category-wise Expenses</h3>
                      <p>
                        Understand where your money is going
                      </p>
                    </div>
                  </div>

                  {(() => {
                    const categories = normalizeCategories(
                      aiData.financial_summary.category_wise_expenses
                    );

                    const entries = Object.entries(categories).sort(
                      (a, b) => b[1] - a[1]
                    );

                    return entries.length === 0 ? (
                      <p>No expense categories found for this month.</p>
                    ) : (
                      entries.map(([category, amount]) => {
                        const total =
                          aiData.financial_summary.total_expenses;

                        const percentage =
                          total > 0 ? (amount / total) * 100 : 0;

                        return (
                          <div
                            key={category}
                            className="ai-category-item"
                          >
                            <div className="ai-category-heading">
                              <strong>{category}</strong>
                              <strong>{formatMoney(amount)}</strong>
                            </div>

                            <div className="ai-category-track">
                              <div
                                className="ai-category-fill"
                                style={{
                                  width: `${Math.min(percentage, 100)}%`,
                                }}
                              />
                            </div>

                            <p>
                              {percentage.toFixed(1)}% of total expenses
                            </p>
                          </div>
                        );
                      })
                    );
                  })()}
                </div>

                <div className="panel ai-report-panel">
                  <div className="ai-report-header">
                    <div className="ai-report-icon">
                      <BrainCircuit size={25} />
                    </div>

                    <div>
                      <h3>Gemini AI Financial Analysis</h3>
                      <p>
                        Personalized insights based on your
                        financial data
                      </p>
                    </div>
                  </div>

                  <div className="ai-markdown">
                    <Suspense
                      fallback={<p>Loading AI report...</p>}
                    >
                      <ReactMarkdown>
                        {aiData.ai_insights}
                      </ReactMarkdown>
                    </Suspense>
                  </div>

                  <div className="ai-report-disclaimer">
                    <strong>Important information</strong>
                    <p>
                      AI-generated insights are for educational
                      and informational purposes only. Verify
                      your financial records before making
                      important financial decisions.
                    </p>
                  </div>
                </div>

                <div className="panel ai-analysis-info">
                  <div>
                    <span>Analysis Period</span>
                    <h4>
                      {aiData.financial_summary.month}
                    </h4>
                  </div>

                  <div>
                    <span>Transactions Analyzed</span>
                    <h4>
                      {aiData.financial_summary.number_of_transactions}
                    </h4>
                  </div>

                  <div>
                    <span>AI Engine</span>
                    <h4>Google Gemini</h4>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {/* ======================================
            OTHER PAGES
        ====================================== */}

        {activePage !== "Overview" &&
          activePage !== "Transactions" &&
          activePage !== "Budgets" &&
          activePage !== "AI Advisor" && (
            <section className="panel placeholder-panel">

              <div className="placeholder-icon">
                {activePage === "Financial Goals" && (
                  <Target size={30} />
                )}

                {activePage === "Settings" && (
                  <Settings size={30} />
                )}
              </div>

              <h2>{activePage}</h2>

              <p>
                This section will be developed in the next
                stages of the project.
              </p>
            </section>
          )}

        <footer className="footer">
          GenAI Financial Advisor · Personal Finance Dashboard
        </footer>

      </main>
    </div>
  );
}

// ==========================================
// SHARED FORM STYLES
// ==========================================

const fieldStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: "11px",
  marginTop: "7px",
  border: "1px solid #d1d5db",
  borderRadius: "7px",
  fontSize: "14px",
  boxSizing: "border-box",
};

const primaryButtonStyle: React.CSSProperties = {
  padding: "12px 20px",
  border: "none",
  borderRadius: "8px",
  background: "#7658e8",
  color: "white",
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
};

const deleteButtonStyle: React.CSSProperties = {
  border: "none",
  background: "transparent",
  color: "#dc2626",
  cursor: "pointer",
  padding: "8px",
};

const formContainerStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "16px",
  padding: "20px",
  margin: "20px 0",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
};

const filterContainerStyle: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "end",
  gap: "16px",
  marginTop: "24px",
};

const statusBadgeStyle: React.CSSProperties = {
  padding: "7px 12px",
  borderRadius: "20px",
  fontSize: "12px",
  fontWeight: 600,
  whiteSpace: "nowrap",
};

const successMessageStyle: React.CSSProperties = {
  color: "#15803d",
  background: "#dcfce7",
  padding: "12px",
  borderRadius: "8px",
  marginTop: "15px",
};

const errorMessageStyle: React.CSSProperties = {
  color: "#b91c1c",
  background: "#fee2e2",
  padding: "12px",
  borderRadius: "8px",
  marginTop: "15px",
};

export default App;