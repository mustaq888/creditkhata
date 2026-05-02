import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Navbar from '../components/Navbar'
import AddLoanForm from '../components/AddLoanForm'
import AddRepaymentForm from '../components/AddRepaymentForm'
import { formatCurrency, formatDate } from '../utils/helpers'
import { exportCustomerPDF } from '../utils/exportPDF'
import toast from 'react-hot-toast'

export default function CustomerDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    customers,
    getLoansForCustomer,
    getRepaymentsForLoan,
    isLoanOverdue,
    getOutstandingBalance,
  } = useApp()

  const [showAddLoan, setShowAddLoan] = useState(false)
  const [showAddRepayment, setShowAddRepayment] = useState(false)

  // Find the customer
  const customer = customers.find(c => c.id === id)

  // If customer not found
  if (!customer) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-16 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-lg">Customer not found.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 text-indigo-600 hover:underline"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const loans = getLoansForCustomer(id)
  const outstanding = getOutstandingBalance(id)
  const hasOverdue = loans.some(isLoanOverdue)

  // Handle PDF export
  function handleExportPDF() {
    exportCustomerPDF(customer, loans, getRepaymentsForLoan, isLoanOverdue)
    toast.success('PDF downloaded!')
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Back button */}
        <button
          onClick={() => navigate('/dashboard')}
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 mb-4 flex items-center gap-1 transition-colors"
        >
          ← Dashboard
        </button>

        {/* Customer header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 mb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  {customer.name}
                </h1>
                {hasOverdue && (
                  <span className="text-xs bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 px-2.5 py-1 rounded-full font-medium">
                    ⚠ Overdue
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Outstanding balance:{' '}
                <span className={`font-semibold ${outstanding > 0 ? 'text-gray-900 dark:text-white' : 'text-green-600'}`}>
                  {formatCurrency(outstanding)}
                </span>
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setShowAddRepayment(true)}
                className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                + Repayment
              </button>
              <button
                onClick={() => setShowAddLoan(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                + Loan
              </button>
              <button
                onClick={handleExportPDF}
                className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Export PDF
              </button>
            </div>
          </div>
        </div>

        {/* Loans */}
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
          Loan History ({loans.length})
        </h2>

        {loans.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center mb-5">
            <p className="text-gray-400 dark:text-gray-500">No loans yet for this customer.</p>
            <button
              onClick={() => setShowAddLoan(true)}
              className="mt-2 text-indigo-600 hover:underline text-sm"
            >
              Add first loan →
            </button>
          </div>
        ) : (
          <div className="space-y-3 mb-6">
            {loans.map(loan => {
              const overdue = isLoanOverdue(loan)
              const repayments = getRepaymentsForLoan(loan.id)
              const isPaid = loan.remainingBalance === 0

              return (
                <div
                  key={loan.id}
                  className={`bg-white dark:bg-gray-800 rounded-xl border p-5 ${
                    overdue
                      ? 'border-red-300 dark:border-red-800 bg-red-50/30 dark:bg-red-900/10'
                      : isPaid
                      ? 'border-green-200 dark:border-green-900'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {/* Loan header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {loan.item}
                        </h3>
                        {overdue && (
                          <span className="text-xs bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full">
                            Overdue
                          </span>
                        )}
                        {isPaid && (
                          <span className="text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">
                            Paid ✓
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Loan details grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Loan Amount</p>
                      <p className="font-mono font-medium text-gray-900 dark:text-white">
                        {formatCurrency(loan.amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Remaining</p>
                      <p className={`font-mono font-semibold ${
                        overdue ? 'text-red-600 dark:text-red-400' :
                        isPaid ? 'text-green-600 dark:text-green-400' :
                        'text-gray-900 dark:text-white'
                      }`}>
                        {formatCurrency(loan.remainingBalance)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Due Date</p>
                      <p className={`font-medium ${overdue ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                        {formatDate(loan.dueDate)}
                      </p>
                    </div>
                  </div>

                  {/* Repayments for this loan */}
                  {repayments.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                        Payments Received
                      </p>
                      <div className="space-y-1.5">
                        {repayments.map(rep => (
                          <div
                            key={rep.id}
                            className="flex items-center justify-between text-sm"
                          >
                            <span className="text-gray-600 dark:text-gray-400">
                              {formatDate(rep.date)}
                            </span>
                            <span className="font-mono font-medium text-green-600 dark:text-green-400">
                              +{formatCurrency(rep.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddLoan && (
        <AddLoanForm
          onClose={() => setShowAddLoan(false)}
          preselectedCustomerId={id}
        />
      )}
      {showAddRepayment && (
        <AddRepaymentForm
          onClose={() => setShowAddRepayment(false)}
          customerId={id}
        />
      )}
    </div>
  )
}
