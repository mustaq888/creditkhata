import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Navbar from '../components/Navbar'
import AddCustomerForm from '../components/AddCustomerForm'
import AddLoanForm from '../components/AddLoanForm'
import { formatCurrency, formatDate } from '../utils/helpers'

export default function DashboardPage() {
  const { customers, getOutstandingBalance, getNextDueDate, isCustomerOverdue } = useApp()
  const navigate = useNavigate()

  // Modal state
  const [showAddCustomer, setShowAddCustomer] = useState(false)
  const [showAddLoan, setShowAddLoan] = useState(false)

  // Search filter
  const [search, setSearch] = useState('')

  // Filter customers by search
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  // Summary stats for top cards
  const totalOutstanding = customers.reduce(
    (sum, c) => sum + getOutstandingBalance(c.id), 0
  )
  const overdueCount = customers.filter(c => isCustomerOverdue(c.id)).length

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Page title */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {customers.length} customers · ₹{formatCurrency(totalOutstanding).replace('₹', '')} outstanding
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddLoan(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              + Add Loan
            </button>
            <button
              onClick={() => setShowAddCustomer(true)}
              className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium px-4 py-2 rounded-lg hover:bg-white dark:hover:bg-gray-800 transition-colors"
            >
              + Customer
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">
              Total Outstanding
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {formatCurrency(totalOutstanding)}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">
              Total Customers
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {customers.length}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-red-200 dark:border-red-900 p-4 col-span-2 sm:col-span-1">
            <p className="text-xs text-red-500 font-medium uppercase tracking-wide">
              Overdue Customers
            </p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
              {overdueCount}
            </p>
          </div>
        </div>

        {/* Search bar */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full sm:w-72 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>

        {/* Customer list */}
        {filteredCustomers.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 dark:text-gray-500 text-lg">
              {search ? 'No customers found.' : 'No customers yet.'}
            </p>
            {!search && (
              <button
                onClick={() => setShowAddCustomer(true)}
                className="mt-3 text-indigo-600 hover:underline text-sm"
              >
                Add your first customer →
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Table header - hidden on mobile */}
            <div className="hidden sm:grid grid-cols-4 px-5 py-3 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              <span>Customer</span>
              <span>Outstanding</span>
              <span>Next Due</span>
              <span>Status</span>
            </div>

            {/* Customer rows */}
            {filteredCustomers.map((customer, index) => {
              const balance = getOutstandingBalance(customer.id)
              const nextDue = getNextDueDate(customer.id)
              const overdue = isCustomerOverdue(customer.id)
              const isLast = index === filteredCustomers.length - 1

              return (
                <button
                  key={customer.id}
                  onClick={() => navigate(`/customer/${customer.id}`)}
                  className={`w-full text-left px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                    !isLast ? 'border-b border-gray-200 dark:border-gray-700' : ''
                  } ${overdue ? 'bg-red-50/30 dark:bg-red-900/10' : ''}`}
                >
                  {/* Mobile layout */}
                  <div className="sm:hidden">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {customer.name}
                      </span>
                      {overdue ? (
                        <span className="text-xs bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-medium">
                          Overdue
                        </span>
                      ) : (
                        <span className="text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full font-medium">
                          Up-to-date
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <span className={`font-mono font-medium ${overdue ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                        {formatCurrency(balance)}
                      </span>
                      <span>Due: {formatDate(nextDue)}</span>
                    </div>
                  </div>

                  {/* Desktop layout */}
                  <div className="hidden sm:grid grid-cols-4 items-center">
                    <span className="font-medium text-gray-900 dark:text-white">
                      {customer.name}
                    </span>
                    <span className={`font-mono font-semibold ${overdue ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                      {formatCurrency(balance)}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400 text-sm">
                      {formatDate(nextDue)}
                    </span>
                    <span>
                      {overdue ? (
                        <span className="text-xs bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 px-2.5 py-1 rounded-full font-medium">
                          ⚠ Overdue
                        </span>
                      ) : (
                        <span className="text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2.5 py-1 rounded-full font-medium">
                          ✓ Up-to-date
                        </span>
                      )}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddCustomer && <AddCustomerForm onClose={() => setShowAddCustomer(false)} />}
      {showAddLoan && <AddLoanForm onClose={() => setShowAddLoan(false)} />}
    </div>
  )
}
