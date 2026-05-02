import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatDate, formatCurrency } from './helpers'

/**
 * Export a customer's full credit statement as a PDF.
 * @param {object} customer - The customer object { id, name }
 * @param {array} loans - All loans for this customer
 * @param {function} getRepayments - Function to get repayments for a loan
 * @param {function} isOverdue - Function to check if a loan is overdue
 */
export function exportCustomerPDF(customer, loans, getRepayments, isOverdue) {
  const doc = new jsPDF()

  // ── Header ──────────────────────────────────────────────────────────────
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('CrediKhaata', 14, 20)

  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text('Customer Credit Statement', 14, 28)

  // Divider line
  doc.setLineWidth(0.5)
  doc.line(14, 32, 196, 32)

  // ── Customer Info ────────────────────────────────────────────────────────
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text(`Customer: ${customer.name}`, 14, 42)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, 14, 50)

  let yPos = 60

  if (loans.length === 0) {
    doc.text('No loan records found.', 14, yPos)
    doc.save(`${customer.name}_statement.pdf`)
    return
  }

  // ── Loans Table ──────────────────────────────────────────────────────────
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Loan History', 14, yPos)
  yPos += 5

  const loanRows = loans.map(loan => [
    loan.item,
    formatCurrency(loan.amount),
    formatDate(loan.dueDate),
    formatCurrency(loan.remainingBalance),
    isOverdue(loan) ? 'OVERDUE' : loan.remainingBalance === 0 ? 'Paid' : 'Active',
  ])

  autoTable(doc, {
    startY: yPos,
    head: [['Item', 'Amount', 'Due Date', 'Remaining', 'Status']],
    body: loanRows,
    theme: 'striped',
    headStyles: { fillColor: [30, 30, 30] },
    didParseCell(data) {
      // Highlight overdue rows in red
      if (data.section === 'body' && data.row.raw[4] === 'OVERDUE') {
        data.cell.styles.textColor = [200, 0, 0]
      }
    },
  })

  yPos = doc.lastAutoTable.finalY + 15

  // ── Repayments per Loan ──────────────────────────────────────────────────
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Repayment History', 14, yPos)
  yPos += 5

  const repaymentRows = []
  loans.forEach(loan => {
    const reps = getRepayments(loan.id)
    reps.forEach(rep => {
      repaymentRows.push([loan.item, formatCurrency(rep.amount), formatDate(rep.date)])
    })
  })

  if (repaymentRows.length === 0) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.text('No repayments recorded yet.', 14, yPos + 8)
  } else {
    autoTable(doc, {
      startY: yPos,
      head: [['Loan Item', 'Amount Paid', 'Date']],
      body: repaymentRows,
      theme: 'striped',
      headStyles: { fillColor: [30, 30, 30] },
    })
  }

  // ── Footer ───────────────────────────────────────────────────────────────
  const pageCount = doc.internal.getNumberOfPages()
  doc.setFontSize(8)
  doc.setTextColor(150)
  doc.text(`Page 1 of ${pageCount} | CrediKhaata`, 14, doc.internal.pageSize.height - 10)

  doc.save(`${customer.name.replace(/ /g, '_')}_statement.pdf`)
}
