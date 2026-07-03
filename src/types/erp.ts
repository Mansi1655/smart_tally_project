export interface Company {
  id: string;
  name: string;
  address: string;
  gstin: string;
  financialYearStart: string; // e.g., "2026-04-01"
  financialYearEnd: string;   // e.g., "2027-03-31"
  state: string;
  phone?: string;
  email?: string;
}

export type LedgerGroup = 
  | 'Sundry Debtors'      // Customer Ledgers
  | 'Sundry Creditors'    // Supplier Ledgers
  | 'Bank Accounts'
  | 'Cash-in-Hand'
  | 'Purchase Accounts'
  | 'Sales Accounts'
  | 'Indirect Expenses'
  | 'Indirect Incomes'
  | 'Duties & Taxes';     // For GST Calculations (CGST, SGST, IGST)

export interface Ledger {
  id: string;
  companyId: string;
  name: string;
  group: LedgerGroup;
  openingBalance: number;  // Positive for Debit, Negative for Credit (or standard numbers)
  currentBalance: number;  // Current outstanding
  address?: string;
  gstin?: string;
  phone?: string;
  email?: string;
  state?: string;          // State is important for GST (CGST/SGST vs IGST)
}

export interface Unit {
  id: string;
  companyId: string;
  symbol: string;          // e.g., "PCS", "KG", "BOX"
  formalName: string;
}

export interface StockItem {
  id: string;
  companyId: string;
  name: string;
  sku: string;
  unitId: string;          // symbol or id of the Unit
  purchaseRate: number;
  salesRate: number;
  openingQty: number;
  quantityOnHand: number;
  gstRate: number;         // e.g., 18 for 18% GST
}

export type VoucherType = 
  | 'CONTRA'
  | 'PAYMENT'
  | 'RECEIPT'
  | 'JOURNAL'
  | 'PURCHASE'
  | 'SALES';

export interface VoucherItem {
  itemId: string;          // StockItem reference
  name: string;            // Snapshotted item name
  quantity: number;
  rate: number;
  amount: number;          // quantity * rate
  gstRate: number;         // e.g., 18
  cgst: number;
  sgst: number;
  igst: number;
  total: number;           // amount + cgst + sgst + igst
}

export interface Voucher {
  id: string;
  companyId: string;
  voucherNo: string;       // Auto-incremented or custom string
  date: string;            // Date in YYYY-MM-DD
  type: VoucherType;
  partyLedgerId: string;   // Sundry Debtor (for Sales), Sundry Creditor (for Purchase), or Cash/Bank
  secondaryLedgerId?: string; // Sales Account, Purchase Account, or Cash/Bank
  items?: VoucherItem[];   // Only applicable for Purchase and Sales vouchers
  amount: number;          // Subtotal amount (before tax)
  taxAmount: number;       // Total CGST + SGST + IGST
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  netAmount: number;       // Final total (amount + taxAmount)
  narration?: string;
}
