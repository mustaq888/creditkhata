# CrediKhaata — Credit Ledger

React portfolio project demonstrating client-side state, forms and ledger workflows. Authentication is simulated.

[Developer portfolio](https://github.com/mustaq888) · [Source repository](https://github.com/mustaq888/creditkhata)

## Project documentation

A simple credit ledger app for small shopkeepers to manage credit sales, track repayments, and monitor overdue payments.

## Features

- **Authentication** – Mock login/signup using localStorage
- **Dashboard** – See all customers with outstanding balance, next due date, and overdue status
- **Customer Detail** – View all loans and repayment history per customer
- **Add Loan** – Record credit sales with item name, amount, and due date
- **Record Repayment** – Log payments against specific loans
- **Overdue Highlighting** – Red indicators for overdue loans and customers
- **Export PDF** – Download a full customer statement as PDF
- **Dark Mode** – Toggle and persisted in localStorage
- **Toast Notifications** – Success/error feedback for all actions
- **Mobile Responsive** – Works on all screen sizes

## Tech Stack

- React 18 + Vite
- React Router DOM v6
- React Hook Form (validation)
- Tailwind CSS (styling)
- React Hot Toast (notifications)
- jsPDF + jsPDF AutoTable (PDF export)
- LocalStorage (persistence, no backend needed)

## Project Structure

```
src/
├── context/
│   └── AppContext.jsx     # Global state (auth, customers, loans, repayments)
├── components/
│   ├── Navbar.jsx          # Top navigation bar
│   ├── Modal.jsx           # Reusable modal wrapper
│   ├── PrivateRoute.jsx    # Route guard for authenticated users
│   ├── AddCustomerForm.jsx # Form to add a new customer
│   ├── AddLoanForm.jsx     # Form to add a credit sale
│   └── AddRepaymentForm.jsx# Form to record a repayment
├── pages/
│   ├── LoginPage.jsx       # Login / Signup page
│   ├── DashboardPage.jsx   # Main dashboard with customer list
│   └── CustomerDetailPage.jsx # Customer ledger view
├── utils/
│   ├── helpers.js          # Date and currency formatting
│   └── exportPDF.js        # PDF export using jsPDF
├── App.jsx                 # Routes and providers
├── main.jsx                # Entry point
└── index.css               # Tailwind directives
```

## Getting Started

### Prerequisites
- Node.js 16+ installed

### Installation

```bash
# Clone or download the project
cd credikhaata

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Login
Use **any email and password** to sign in (authentication is mocked). The app comes with sample data pre-loaded so you can explore immediately.

### Build for Production

```bash
npm run build
```

## Data Structure

All data is stored in **localStorage** under these keys:

| Key | Description |
|-----|-------------|
| `ck_user` | Currently logged-in user |
| `ck_customers` | Array of customers `{ id, name }` |
| `ck_loans` | Array of loans `{ id, customerId, item, amount, dueDate, remainingBalance }` |
| `ck_repayments` | Array of repayments `{ id, loanId, amount, date }` |
| `ck_darkmode` | Dark mode preference (boolean) |

## Business Logic

- **Outstanding Balance** = sum of `remainingBalance` across all loans for a customer
- **Overdue** = `currentDate > dueDate` AND `remainingBalance > 0`
- **Repayment** reduces the `remainingBalance` of the selected loan (cannot go below 0)
- **Next Due Date** = earliest due date among unpaid loans

## Deployed demonstration

[Vercel demo](https://creditkhata-psi.vercel.app)

Vercel production build status: READY (checked December 14, 2026). Deployment readiness is not a full functional or database verification.
