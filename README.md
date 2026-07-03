# SmartERP - Billing, Inventory & Accounting Management System

SmartERP is a web-based Billing, Inventory, Accounting, and Business Management system inspired by Tally's keyboard-first flow, built using modern web technologies. 

It is designed to replicate the traditional desktop accounting workflow completely inside a web browser, prioritizing rapid keyboard shortcuts and navigation, which allows users to perform ledger creations, stock entries, and invoicing without ever needing a mouse.

---

## 🚀 Key MVP Features

### 1. Masters Management (Ledgers & Stock Items)
- **Supplier Ledger (Sundry Creditors)**: Manage supplier profiles, addresses, contact details, GSTIN, and live outstanding balances.
- **Customer Ledger (Sundry Debtors)**: Manage customer profiles, contact numbers, GSTIN, and live outstanding receivables.
- **Stock Item / Inventory**: Store stock names, SKUs, Units of Measure (UOM), default Purchase/Sales rates, opening stock levels, live quantity on hand, and applicable GST rate (exempt, 5%, 12%, 18%, 28%).

### 2. Transaction Vouchers
- **Sales Voucher / Customer Invoicing (F8)**: Multi-item billing system that decreases stock counts, updates customer outstanding balances, and generates a formatted tax invoice.
- **Purchase Voucher / Indirect Stock Entry (F9)**: Multi-item recording system that increases stock counts, updates supplier outstanding dues, and registers input tax.
- **Automated Indian GST Engine**: Detects whether a transaction is **Intra-State** (matching Company State and Party State -> CGST + SGST split) or **Inter-State** (mismatched states -> IGST routed), and computes tax percentages automatically.

### 3. Financial & Inventory Reports
- **Trial Balance**: Verifies credit and debit ledger entries, ensuring full double-entry balance integrity.
- **Profit & Loss Statement**: Calculates Sales Revenue, cost of goods sold (COGS) based on opening/closing stock valuations, and indirect expenses/incomes to show live gross and net profits.
- **Balance Sheet**: Compiles assets (cash, bank, customer receivables, closing stock value) against liabilities (supplier payables, net profit earnings).
- **Stock Summary**: Displays live inventory counts, UOMs, individual purchase rates, and total stock valuations.

### 4. Tally-Style Command-Line Calculator (F4)
- Activated globally by pressing **F4** (slides up from the bottom).
- Supports percentage arithmetic (e.g., `1200 * 18%` evaluates to `216`, and `5000 + 12%` evaluates to `5600`).
- Keeps calculation history and logs.

---

## ⌨️ Keyboard Navigation System

SmartERP can be operated 100% via the keyboard:

| Shortcut Key | Action |
| :--- | :--- |
| **F1** | Switch active company |
| **F4** | Toggle bottom Calculator panel |
| **F8** | Switch voucher screen to **Sales Voucher** (Customer Bill) |
| **F9** | Switch voucher screen to **Purchase Voucher** (Indirect Stock Entry) |
| **Arrow Down (↓)** | Move selection down in menus / selectors |
| **Arrow Up (↑)** | Move selection up in menus / selectors |
| **Enter** | Select highlighted item / advance to the next form field |
| **Escape (ESC)** | Go back to the previous screen / quit the current active form |
| **Alt + T** | Show Trial Balance Report (while in Reports view) |
| **Alt + P** | Show Profit & Loss Report (while in Reports view) |
| **Alt + B** | Show Balance Sheet Report (while in Reports view) |
| **Alt + R** | Show Stock Summary Report (while in Reports view) |
| **Ctrl + P** | Open browser Print Dialog (styled for clean thermal/A4 invoices) |

> [!TIP]
> In all menus (such as the Gateway of SmartERP), you can also press the **red highlighted character** (e.g., `C` for Create Customer, `V` for Voucher Entry) to open the screen instantly without scrolling.

---

## 🛠️ Technology Stack
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (using `@tailwindcss/vite` plugin)
- **Icons**: Lucide React
- **Persistence**: HTML5 Web LocalStorage (for data safety across page reloads)

---

## 📂 Project Structure

```text
src/
├── assets/             # Default static resources
├── types/
│   └── erp.ts          # Strongly typed Company, Ledger, Stock, and Voucher structures
├── context/
│   └── ERPContext.tsx  # React state engine, tax logic, stock adjustments, and storage sync
├── hooks/
│   └── useKeyboardNav.ts # Listeners for keyboard menus and form Enter key advance
├── components/
│   ├── CompanySelection.tsx # Up to 5 multi-company dashboard switchboard
│   ├── Gateway.tsx          # Central Gateway dashboard panel
│   ├── LedgerForm.tsx       # Unified master form for Customers, Suppliers, and Stock Items
│   ├── VoucherEntry.tsx     # Double-entry Sales/Purchase forms with live GST calculation
│   ├── Reports.tsx          # Automated Trial Balance, P&L, Balance Sheet, and Stock Valuation
│   └── Calculator.tsx       # Bottom slide-up math command panel (F4)
├── App.tsx             # Parent Router and frame layout
├── index.css           # Global CSS variables, print page stylesheets, and theme overrides
└── main.tsx            # App render root
```

---

## ⚡ Setup & Installation

Follow these steps to run the application locally:

### 1. Install Node.js
Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 2. Install Dependencies
Run the following command in the project root:
```bash
npm install
```

### 3. Run Development Server
Start the local server:
```bash
npm run dev
```
Open your browser and navigate to the local URL (usually `http://localhost:5173`).

### 4. Build for Production
To bundle the project for distribution or hosting:
```bash
npm run build
```
This compiles the TypeScript files and outputs static files into the `dist/` directory, which can be deployed directly to Netlify, Vercel, or GitHub Pages.

---

## 📑 Grading & Verification Guide

For teachers/evaluators inspecting the project:
1. **Zero Configuration**: The app comes pre-seeded with a default company ("Apex Technologies Pvt Ltd"), pre-configured units of measure, default cash/bank registers, sample vendors/customers, and 3 starter stock items. You can test it immediately without typing.
2. **Keyboard Verify**: Open the Gateway, focus on any option, and navigate using `↓` and `↑` keys. Hit `Enter` to open. Press `Esc` to go back.
3. **Transaction Routing**: Go to **Voucher Entry (V)**:
   - Select **Globex Retailers** (Customer from Karnataka). The tax details will automatically route to **IGST** (Inter-State) because the company state is Maharashtra.
   - Change type to **Purchase Voucher (F9)** and select **Acme Distributors** (Supplier from Maharashtra). The tax details will automatically route to **CGST + SGST** (Intra-State).
4. **Report Synchronization**: Fill in a Sales Voucher. Upon saving, click **Save & Print**. Go back to the Gateway (ESC) and open **Profit & Loss Statement (P)** or **Stock Summary (R)**. You will see that the stock counts have decreased and the revenue metrics have updated in real time.
5. **Print Styles**: When viewing any invoice preview, press `Ctrl + P`. The page stylesheet hides headers, menus, side-keys, and the calculator, printing *only* a neat, professional business bill.
