import { useForm } from 'react-hook-form'
import { useApp } from '../context/AppContext'
import toast from 'react-hot-toast'
import Modal from './Modal'
import { todayString } from '../utils/helpers'

export default function AddLoanForm({ onClose, preselectedCustomerId }) {
  const { customers, addLoan } = useApp()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      customerId: preselectedCustomerId || '',
      dueDate: todayString(),
    },
  })

  function onSubmit(data) {
    addLoan(data.customerId, data.item, data.amount, data.dueDate)
    const customer = customers.find(c => c.id === data.customerId)
    toast.success(`Loan added for ${customer?.name}!`)
    onClose()
  }

  return (
    <Modal title="Add Credit Sale (Loan)" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Customer selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Customer *
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            {...register('customerId', { required: 'Please select a customer' })}
          >
            <option value="">Select customer...</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.customerId && (
            <p className="mt-1 text-sm text-red-500">{errors.customerId.message}</p>
          )}
        </div>

        {/* Item name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Item / Description *
          </label>
          <input
            type="text"
            placeholder="e.g. Rice & Flour (10kg)"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            {...register('item', { required: 'Item description is required' })}
          />
          {errors.item && (
            <p className="mt-1 text-sm text-red-500">{errors.item.message}</p>
          )}
        </div>

        {/* Loan amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Loan Amount (₹) *
          </label>
          <input
            type="number"
            placeholder="e.g. 500"
            min="1"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            {...register('amount', {
              required: 'Loan amount is required',
              min: { value: 1, message: 'Amount must be at least ₹1' },
            })}
          />
          {errors.amount && (
            <p className="mt-1 text-sm text-red-500">{errors.amount.message}</p>
          )}
        </div>

        {/* Due date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Due Date *
          </label>
          <input
            type="date"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            {...register('dueDate', { required: 'Due date is required' })}
          />
          {errors.dueDate && (
            <p className="mt-1 text-sm text-red-500">{errors.dueDate.message}</p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Add Loan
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
    </Modal>
  )
}
