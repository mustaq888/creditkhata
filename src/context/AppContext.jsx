import React, { createContext, useContext, useState, useEffect } from 'react'

// Create the context
const AppContext = createContext(null)

// Helper: load data from localStorage with a fallback default
function loadFromStorage(key, defaultValue) {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : defaultValue
  } catch {
    return defaultValue
  }
}

// Helper: save data to localStorage
function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// Seed data so the app has something to show on first load
const SEED_CUSTOMERS = [
  { id: 'c1', name: 'Ravi Kumar' },
  { id: 'c2', name: 'Sunita Devi' },
  { id: 'c3', name: 'Mohan Lal' },
]

const SEED_LOANS = [
  {
    id: 'l1',
    customerId: 'c1',
    item: 'Rice & Flour',
    amount: 1200,
    dueDate: '2025-04-10', // overdue
    remainingBalance: 1200,
  },
  {
    id: 'l2',
    customerId: 'c1',
    item: 'Cooking Oil',
    amount: 800,
    dueDate: '2025-08-01',
    remainingBalance: 300,
  },
  {
    id: 'l3',
    customerId: 'c2',
    item: 'Saree Stitching',
    amount: 500,
    dueDate: '2025-07-15',
    remainingBalance: 500,
  },
  {
    id: 'l4',
    customerId: 'c3',
    item: 'Sugar & Tea',
    amount: 600,
    dueDate: '2025-03-20', // overdue
    remainingBalance: 200,
  },
]

const SEED_REPAYMENTS = [
  { id: 'r1', loanId: 'l2', amount: 500, date: '2025-05-10' },
  { id: 'r2', loanId: 'l4', amount: 400, date: '2025-04-01' },
]

export function AppProvider({ children }) {
  // Auth state
  const [currentUser, setCurrentUser] = useState(() => loadFromStorage('ck_user', null))

  // App data - load from localStorage or use seed data
  const [customers, setCustomers] = useState(() => {
    const stored = loadFromStorage('ck_customers', null)
    if (stored) return stored
    saveToStorage('ck_customers', SEED_CUSTOMERS)
    return SEED_CUSTOMERS
  })

  const [loans, setLoans] = useState(() => {
    const stored = loadFromStorage('ck_loans', null)
    if (stored) return stored
    saveToStorage('ck_loans', SEED_LOANS)
    return SEED_LOANS
  })

  const [repayments, setRepayments] = useState(() => {
    const stored = loadFromStorage('ck_repayments', null)
    if (stored) return stored
    saveToStorage('ck_repayments', SEED_REPAYMENTS)
    return SEED_REPAYMENTS
  })

  // Dark mode state
  const [darkMode, setDarkMode] = useState(() => {
    return loadFromStorage('ck_darkmode', false)
  })

  // Apply dark class to html element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    saveToStorage('ck_darkmode', darkMode)
  }, [darkMode])

  // Persist customers to localStorage whenever they change
  useEffect(() => { saveToStorage('ck_customers', customers) }, [customers])
  useEffect(() => { saveToStorage('ck_loans', loans) }, [loans])
  useEffect(() => { saveToStorage('ck_repayments', repayments) }, [repayments])

  // ─── AUTH ──────────────────────────────────────────────────────────────────

  function login(email, password) {
    // Mocked auth: any email/password works. In production, call a real API.
    const user = { email, name: email.split('@')[0] }
    setCurrentUser(user)
    saveToStorage('ck_user', user)
    return true
  }

  function signup(email, password, name) {
    const user = { email, name: name || email.split('@')[0] }
    setCurrentUser(user)
    saveToStorage('ck_user', user)
    return true
  }

  function logout() {
    setCurrentUser(null)
    localStorage.removeItem('ck_user')
  }

  // ─── CUSTOMERS ─────────────────────────────────────────────────────────────

  function addCustomer(name) {
    const newCustomer = {
      id: 'c' + Date.now(),
      name: name.trim(),
    }
    setCustomers(prev => [...prev, newCustomer])
    return newCustomer
  }

  // ─── LOANS ─────────────────────────────────────────────────────────────────

  function addLoan(customerId, item, amount, dueDate) {
    const newLoan = {
      id: 'l' + Date.now(),
      customerId,
      item: item.trim(),
      amount: Number(amount),
      dueDate,
      remainingBalance: Number(amount), // starts fully unpaid
    }
    setLoans(prev => [...prev, newLoan])
    return newLoan
  }

  // ─── REPAYMENTS ────────────────────────────────────────────────────────────

  function addRepayment(loanId, amount, date) {
    const repaymentAmount = Number(amount)

    // Create the repayment record
    const newRepayment = {
      id: 'r' + Date.now(),
      loanId,
      amount: repaymentAmount,
      date,
    }
    setRepayments(prev => [...prev, newRepayment])

    // Reduce the loan's remaining balance (can't go below 0)
    setLoans(prev =>
      prev.map(loan =>
        loan.id === loanId
          ? { ...loan, remainingBalance: Math.max(0, loan.remainingBalance - repaymentAmount) }
          : loan
      )
    )

    return newRepayment
  }

  // ─── HELPER COMPUTATIONS ───────────────────────────────────────────────────

  // Check if a loan is overdue
  function isLoanOverdue(loan) {
    if (loan.remainingBalance <= 0) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const due = new Date(loan.dueDate)
    return today > due
  }

  // Get all loans for a specific customer
  function getLoansForCustomer(customerId) {
    return loans.filter(l => l.customerId === customerId)
  }

  // Get all repayments for a specific loan
  function getRepaymentsForLoan(loanId) {
    return repayments.filter(r => r.loanId === loanId)
  }

  // Get total outstanding balance for a customer
  function getOutstandingBalance(customerId) {
    return getLoansForCustomer(customerId)
      .reduce((sum, loan) => sum + loan.remainingBalance, 0)
  }

  // Get the nearest upcoming due date for a customer (from unpaid loans)
  function getNextDueDate(customerId) {
    const unpaidLoans = getLoansForCustomer(customerId).filter(l => l.remainingBalance > 0)
    if (unpaidLoans.length === 0) return null
    const sorted = [...unpaidLoans].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    return sorted[0].dueDate
  }

  // Check if any loan for a customer is overdue
  function isCustomerOverdue(customerId) {
    return getLoansForCustomer(customerId).some(isLoanOverdue)
  }

  const value = {
    // State
    currentUser,
    customers,
    loans,
    repayments,
    darkMode,

    // Actions
    login,
    signup,
    logout,
    addCustomer,
    addLoan,
    addRepayment,
    setDarkMode,

    // Helpers
    isLoanOverdue,
    getLoansForCustomer,
    getRepaymentsForLoan,
    getOutstandingBalance,
    getNextDueDate,
    isCustomerOverdue,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// Custom hook to use the context
export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
