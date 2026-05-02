import { useForm } from 'react-hook-form'
import { useApp } from '../context/AppContext'
import toast from 'react-hot-toast'
import Modal from './Modal'
import { todayString, formatCurrency } from '../utils/helpers'

export default function AddRepaymentForm({ onClose, customerId }) {
  const { loans, addRepayment, getLoansForCustomer } = useApp()

  // Get only loans with remaining balance for this customer
  const availableLoans = getLoansForCustomer(customerId).filter(l => l.remainingBalance > 0)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      loanId: '',
      date: todayString(),
    },
  })

  // Watch selected loan to show remaining balance hint
  const selectedLoanId = watch('loanId')
  const selectedLoan = loans.find(l => l.id === selectedLoanId)

  function onSubmit(data) {
    // Repayment can't exceed remaining balance
    const maxAmount = selectedLoan?.remainingBalance || Infinity
    if (Number(data.amount) > maxAmount) {
      toast.error(`Amount exceeds remaining balance of ${formatCurrency(maxAmount)}`)
      return
    }

    addRepayment(data.loanId, data.amount, data.date)
    toast.success(`Repayment of ${formatCurrency(data.amount)} recorded!`)
    onClose()
  }

  return (
    <Modal title="Record Repayment" onClose={onClose}>
      {availableLoans.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-gray-500 dark:text-gray-400">No outstanding loans to repay. 🎉</p>
          <button
            onClick={onClose}
            className="mt-4 text-indigo-600 hover:underline text-sm"
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Loan selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Select Loan *
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              {...register('loanId', { required: 'Please select a loan' })}
            >
              <option value="">Select loan...</option>
              {availableLoans.map(loan => (
                <option key={loan.id} value={loan.id}>
                  {loan.item} — {formatCurrency(loan.remainingBalance)} due
                </option>
              ))}
            </select>
            {errors.loanId && (
              <p className="mt-1 text-sm text-red-500">{errors.loanId.message}</p>
            )}
            {/* Show remaining balance hint */}
            {selectedLoan && (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Remaining: {formatCurrency(selectedLoan.remainingBalance)}
              </p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Repayment Amount (₹) *
            </label>
            <input
              type="number"
              placeholder="e.g. 200"
              min="1"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              {...register('amount', {
                required: 'Amount is required',
                min: { value: 1, message: 'Amount must be at least ₹1' },
              })}
            />
            {errors.amount && (
              <p className="mt-1 text-sm text-red-500">{errors.amount.message}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Repayment Date *
            </label>
            <input
              type="date"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              {...register('date', { required: 'Date is required' })}
            />
            {errors.date && (
              <p className="mt-1 text-sm text-red-500">{errors.date.message}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Record Payment
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium py-2 px-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
