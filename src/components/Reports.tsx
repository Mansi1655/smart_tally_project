import React, { useState, useEffect } from 'react';
import { useERP } from '../context/ERPContext';
import { ArrowLeft, Printer, TrendingUp, ShieldAlert } from 'lucide-react';

interface ReportsProps {
  initialTab?: 'TRIAL' | 'PL' | 'BALANCE' | 'STOCK';
  onClose: () => void;
}

export const Reports: React.FC<ReportsProps> = ({ initialTab = 'TRIAL', onClose }) => {
  const { ledgers, stockItems, vouchers, activeCompany } = useERP();
  const [tab, setTab] = useState<'TRIAL' | 'PL' | 'BALANCE' | 'STOCK'>(initialTab);

  // Alt shortcuts for reports tabs
  useEffect(() => {
    const handleReportKeys = (e: KeyboardEvent) => {
      if (e.altKey) {
        if (e.key.toLowerCase() === 't') {
          e.preventDefault();
          setTab('TRIAL');
        } else if (e.key.toLowerCase() === 'p') {
          e.preventDefault();
          setTab('PL');
        } else if (e.key.toLowerCase() === 'b') {
          e.preventDefault();
          setTab('BALANCE');
        } else if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          setTab('STOCK');
        }
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleReportKeys);
    return () => window.removeEventListener('keydown', handleReportKeys);
  }, [onClose]);

  // Inventory Valuation (Closing Stock Value)
  const stockValuation = stockItems.reduce((acc, item) => {
    const val = Math.max(0, item.quantityOnHand) * item.purchaseRate;
    return acc + val;
  }, 0);

  // Sales Vouchers total (excl tax)
  const totalSalesRevenue = vouchers
    .filter(v => v.type === 'SALES')
    .reduce((acc, v) => acc + v.amount, 0);

  // Purchase Vouchers total (excl tax)
  const totalPurchasesCost = vouchers
    .filter(v => v.type === 'PURCHASE')
    .reduce((acc, v) => acc + v.amount, 0);

  // Indirect expenses ledger balances
  const indirectExpenses = ledgers
    .filter(l => l.group === 'Indirect Expenses')
    .reduce((acc, l) => acc + l.currentBalance, 0);

  // Indirect incomes ledger balances
  const indirectIncomes = ledgers
    .filter(l => l.group === 'Indirect Incomes')
    .reduce((acc, l) => acc + l.currentBalance, 0);

  // Calculate Net Profit
  // COGS = Purchases + (Opening Stock Valuation - Closing Stock Valuation)
  // Let's assume opening stock valuation is the sum of items' opening qty * rate
  const openingStockValuation = stockItems.reduce((acc, item) => {
    return acc + (item.openingQty * item.purchaseRate);
  }, 0);

  const costOfGoodsSold = totalPurchasesCost + openingStockValuation - stockValuation;
  const grossProfit = totalSalesRevenue - costOfGoodsSold;
  const netProfit = grossProfit + indirectIncomes - indirectExpenses;

  // Debit/Credit Lists for Trial Balance
  const trialBalanceEntries = ledgers.map(l => {
    let debit = 0;
    let credit = 0;

    // Standard Debit/Credit groupings
    const isDebitGroup = 
      l.group === 'Sundry Debtors' || 
      l.group === 'Bank Accounts' || 
      l.group === 'Cash-in-Hand' || 
      l.group === 'Indirect Expenses' ||
      l.group === 'Purchase Accounts';

    if (isDebitGroup) {
      if (l.currentBalance >= 0) {
        debit = l.currentBalance;
      } else {
        credit = Math.abs(l.currentBalance);
      }
    } else {
      if (l.currentBalance >= 0) {
        credit = l.currentBalance;
      } else {
        debit = Math.abs(l.currentBalance);
      }
    }

    return { name: l.name, group: l.group, debit, credit };
  });

  const totalDebits = trialBalanceEntries.reduce((acc, item) => acc + item.debit, 0);
  const totalCredits = trialBalanceEntries.reduce((acc, item) => acc + item.credit, 0);

  // Render Functions
  return (
    <div className="flex-1 p-6">
      {/* Tab Navigation */}
      <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4 no-print">
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose}
            className="rounded bg-slate-800 p-1.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition cursor-pointer"
            title="Go Back (Esc)"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="flex rounded-md bg-slate-900 p-0.5 border border-slate-800">
            <button
              onClick={() => setTab('TRIAL')}
              className={`rounded-md px-4 py-1.5 text-xs font-semibold tracking-wide transition cursor-pointer ${
                tab === 'TRIAL' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Trial Balance <span className="text-[9px] font-normal text-emerald-300 ml-1">Alt+T</span>
            </button>
            <button
              onClick={() => setTab('PL')}
              className={`rounded-md px-4 py-1.5 text-xs font-semibold tracking-wide transition cursor-pointer ${
                tab === 'PL' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Profit & Loss <span className="text-[9px] font-normal text-emerald-300 ml-1">Alt+P</span>
            </button>
            <button
              onClick={() => setTab('BALANCE')}
              className={`rounded-md px-4 py-1.5 text-xs font-semibold tracking-wide transition cursor-pointer ${
                tab === 'BALANCE' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Balance Sheet <span className="text-[9px] font-normal text-emerald-300 ml-1">Alt+B</span>
            </button>
            <button
              onClick={() => setTab('STOCK')}
              className={`rounded-md px-4 py-1.5 text-xs font-semibold tracking-wide transition cursor-pointer ${
                tab === 'STOCK' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Stock Summary <span className="text-[9px] font-normal text-emerald-300 ml-1">Alt+R</span>
            </button>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition cursor-pointer hover:text-white"
        >
          <Printer size={14} />
          <span>Print Statement (Ctrl + P)</span>
        </button>
      </div>

      <div className="mx-auto max-w-4xl border border-slate-800 bg-slate-900/60 p-6 rounded-lg shadow-xl text-slate-200 print-container print-shadow-none">
        {/* Header (Company Identity) */}
        <div className="border-b border-slate-800 pb-4 mb-6 text-center">
          <h2 className="text-xl font-bold tracking-wider text-emerald-400 print:text-black">
            {tab === 'TRIAL' && 'TRIAL BALANCE'}
            {tab === 'PL' && 'PROFIT & LOSS STATEMENT'}
            {tab === 'BALANCE' && 'BALANCE SHEET'}
            {tab === 'STOCK' && 'STOCK SUMMARY'}
          </h2>
          <p className="text-sm font-semibold mt-1 print:text-black">{activeCompany?.name}</p>
          <p className="text-xs text-slate-400 print:text-black">
            Financial Year: {activeCompany?.financialYearStart} to {activeCompany?.financialYearEnd}
          </p>
        </div>

        {/* TRIAL BALANCE TAB */}
        {tab === 'TRIAL' && (
          <div className="space-y-4">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 font-bold">
                  <th className="p-3">Particulars (Ledger Name)</th>
                  <th className="p-3">Group</th>
                  <th className="p-3 text-right w-40">Debit (Dr) Amount</th>
                  <th className="p-3 text-right w-40">Credit (Cr) Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/50 bg-slate-950/10">
                {trialBalanceEntries.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/25 print:text-black">
                    <td className="p-3 font-semibold text-slate-300 print:text-black">{item.name}</td>
                    <td className="p-3 text-slate-500 font-medium">{item.group}</td>
                    <td className="p-3 text-right font-mono text-slate-200 print:text-black">
                      {item.debit > 0 ? `₹${item.debit.toFixed(2)}` : '-'}
                    </td>
                    <td className="p-3 text-right font-mono text-slate-200 print:text-black">
                      {item.credit > 0 ? `₹${item.credit.toFixed(2)}` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-950/80 font-bold border-t-2 border-slate-850 text-sm print:text-black">
                  <td className="p-3" colSpan={2}>Grand Total</td>
                  <td className="p-3 text-right font-mono text-emerald-400 print:text-black">₹{totalDebits.toFixed(2)}</td>
                  <td className="p-3 text-right font-mono text-emerald-400 print:text-black">₹{totalCredits.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>

            {Math.abs(totalDebits - totalCredits) > 0.01 && (
              <div className="flex items-center gap-2 rounded bg-amber-950/30 border border-amber-900 text-amber-300 p-3 text-xs">
                <ShieldAlert size={16} />
                <span>Accounting Warning: Debits and Credits do not match by ₹{Math.abs(totalDebits - totalCredits).toFixed(2)}. Check opening balances.</span>
              </div>
            )}
          </div>
        )}

        {/* PROFIT & LOSS TAB */}
        {tab === 'PL' && (
          <div className="grid grid-cols-2 gap-8 divide-x divide-slate-800 text-xs">
            {/* Debit Side (Costs & Expenses) */}
            <div className="space-y-4 pr-4">
              <h3 className="text-slate-400 font-bold border-b border-slate-800 pb-1">Trading Cost / Expenses</h3>
              <div className="space-y-3 font-mono">
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-300">Opening Stock Value:</span>
                  <span>₹{openingStockValuation.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-300">Add: Purchase Accounts:</span>
                  <span>₹{totalPurchasesCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400 border-b border-slate-850 pb-1 pl-4">
                  <span>Less: Closing Stock:</span>
                  <span>-₹{stockValuation.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold border-b border-slate-800 pb-1">
                  <span>Cost of Goods Sold (COGS):</span>
                  <span>₹{costOfGoodsSold.toFixed(2)}</span>
                </div>

                {/* Indirect Expenses */}
                <div className="pt-2">
                  <span className="text-slate-400 font-bold block mb-1">Indirect Expenses</span>
                  {ledgers.filter(l => l.group === 'Indirect Expenses').map(l => (
                    <div key={l.id} className="flex justify-between text-slate-300 text-xs pl-2 py-0.5">
                      <span>{l.name}:</span>
                      <span>₹{l.currentBalance.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-bold border-t border-slate-850 pt-1 text-slate-200 mt-1">
                    <span>Total Indirect Expenses:</span>
                    <span>₹{indirectExpenses.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Credit Side (Revenue & Incomes) */}
            <div className="space-y-4 pl-8">
              <h3 className="text-slate-400 font-bold border-b border-slate-800 pb-1">Operating Revenue / Incomes</h3>
              <div className="space-y-3 font-mono">
                <div className="flex justify-between font-bold">
                  <span className="text-slate-300">Sales Revenue Accounts:</span>
                  <span>₹{totalSalesRevenue.toFixed(2)}</span>
                </div>

                <div className="flex justify-between border-t border-slate-800 pt-2 font-bold text-emerald-400">
                  <span>Gross Profit (Trading Margin):</span>
                  <span>₹{grossProfit.toFixed(2)}</span>
                </div>

                {/* Indirect Incomes */}
                <div className="pt-4 border-t border-slate-800">
                  <span className="text-slate-400 font-bold block mb-1">Indirect Incomes</span>
                  {ledgers.filter(l => l.group === 'Indirect Incomes').map(l => (
                    <div key={l.id} className="flex justify-between text-slate-300 text-xs pl-2 py-0.5">
                      <span>{l.name}:</span>
                      <span>₹{l.currentBalance.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-bold border-t border-slate-850 pt-1 text-slate-200 mt-1">
                    <span>Total Indirect Incomes:</span>
                    <span>₹{indirectIncomes.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Final Bottom Net Result Box */}
            <div className="col-span-2 mt-6 pt-4 border-t-2 border-slate-800 flex justify-between items-center text-sm font-bold bg-slate-950/30 p-4 rounded border border-slate-800">
              <div className="flex items-center gap-2">
                <TrendingUp className="text-emerald-400" />
                <span className="text-slate-400">Net Profit for the Year:</span>
              </div>
              <span className={`font-mono text-base ${netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                ₹{netProfit.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {/* BALANCE SHEET TAB */}
        {tab === 'BALANCE' && (
          <div className="grid grid-cols-2 gap-8 divide-x divide-slate-800 text-xs">
            {/* Liabilities Side */}
            <div className="space-y-4 pr-4">
              <h3 className="text-slate-400 font-bold border-b border-slate-800 pb-1">Liabilities & Equities</h3>
              <div className="space-y-3 font-mono">
                <div>
                  <span className="text-slate-400 font-bold block mb-1">Current Liabilities</span>
                  {ledgers.filter(l => l.group === 'Sundry Creditors').map(l => (
                    <div key={l.id} className="flex justify-between text-slate-300 text-xs pl-2 py-0.5">
                      <span>{l.name} (Creditor):</span>
                      <span>₹{l.currentBalance.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-bold border-t border-slate-850 pt-1 text-slate-200 mt-1">
                    <span>Total Sundry Creditors:</span>
                    <span>₹{ledgers.filter(l => l.group === 'Sundry Creditors').reduce((a, l) => a + l.currentBalance, 0).toFixed(2)}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-850">
                  <div className="flex justify-between font-bold text-slate-200">
                    <span>Profit & Loss A/c (Net Earnings):</span>
                    <span className={netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      ₹{netProfit.toFixed(2)}
                    </span>
                  </div>
                </div>
                
                {/* Balancing Subtotal */}
                <div className="pt-4 border-t-2 border-slate-800 font-bold text-slate-100 text-sm flex justify-between">
                  <span>Total Capital & Liabilities:</span>
                  <span>
                    ₹{(
                      ledgers.filter(l => l.group === 'Sundry Creditors').reduce((a, l) => a + l.currentBalance, 0) + netProfit
                    ).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Assets Side */}
            <div className="space-y-4 pl-8">
              <h3 className="text-slate-400 font-bold border-b border-slate-800 pb-1">Assets</h3>
              <div className="space-y-3 font-mono">
                {/* Cash/Bank Current Assets */}
                <div>
                  <span className="text-slate-400 font-bold block mb-1 font-sans">Bank / Cash Accounts</span>
                  {ledgers.filter(l => l.group === 'Cash-in-Hand' || l.group === 'Bank Accounts').map(l => (
                    <div key={l.id} className="flex justify-between text-slate-300 text-xs pl-2 py-0.5">
                      <span>{l.name}:</span>
                      <span>₹{l.currentBalance.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Sundry Debtors */}
                <div>
                  <span className="text-slate-400 font-bold block mb-1 font-sans">Sundry Debtors (Customer Receivables)</span>
                  {ledgers.filter(l => l.group === 'Sundry Debtors').map(l => (
                    <div key={l.id} className="flex justify-between text-slate-300 text-xs pl-2 py-0.5">
                      <span>{l.name}:</span>
                      <span>₹{l.currentBalance.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Closing Stock Asset */}
                <div className="border-t border-slate-850 pt-2 flex justify-between font-bold text-slate-200">
                  <span className="font-sans text-xs">Closing Stock (Inventory Value):</span>
                  <span>₹{stockValuation.toFixed(2)}</span>
                </div>

                {/* Assets Grand Total */}
                <div className="pt-8 border-t-2 border-slate-800 font-bold text-slate-100 text-sm flex justify-between">
                  <span>Total Assets:</span>
                  <span>
                    ₹{(
                      ledgers.filter(l => l.group === 'Cash-in-Hand' || l.group === 'Bank Accounts' || l.group === 'Sundry Debtors')
                        .reduce((a, l) => a + l.currentBalance, 0) + stockValuation
                    ).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STOCK SUMMARY TAB */}
        {tab === 'STOCK' && (
          <div className="space-y-4">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 font-bold">
                  <th className="p-3">SKU</th>
                  <th className="p-3">Stock Item Name</th>
                  <th className="p-3 text-right">QtyOnHand</th>
                  <th className="p-3 text-right">UOM</th>
                  <th className="p-3 text-right">Purchase Rate</th>
                  <th className="p-3 text-right">Valuation Rate</th>
                  <th className="p-3 text-right w-40">Total Valuation (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/50 bg-slate-950/10">
                {stockItems.map(item => {
                  const qty = Math.max(0, item.quantityOnHand);
                  const val = qty * item.purchaseRate;

                  return (
                    <tr key={item.id} className="hover:bg-slate-900/25 print:text-black">
                      <td className="p-3 font-mono text-slate-400 font-semibold">{item.sku}</td>
                      <td className="p-3 font-semibold text-slate-200 print:text-black">{item.name}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-100 print:text-black">{qty}</td>
                      <td className="p-3 text-right text-slate-500 font-semibold">{item.unitId}</td>
                      <td className="p-3 text-right font-mono">₹{item.purchaseRate.toFixed(2)}</td>
                      <td className="p-3 text-right font-mono">₹{item.purchaseRate.toFixed(2)}</td>
                      <td className="p-3 text-right font-mono text-slate-100 font-bold print:text-black">
                        ₹{val.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-slate-950/80 font-bold border-t-2 border-slate-850 text-sm print:text-black">
                  <td className="p-3" colSpan={2}>Grand Total</td>
                  <td className="p-3 text-right font-mono text-emerald-400 print:text-black">
                    {stockItems.reduce((acc, i) => acc + Math.max(0, i.quantityOnHand), 0)}
                  </td>
                  <td className="p-3" colSpan={3}></td>
                  <td className="p-3 text-right font-mono text-emerald-400 print:text-black">
                    ₹{stockValuation.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>

            {stockItems.length === 0 && (
              <div className="text-center py-8 text-slate-500 text-sm">
                No items recorded in inventory. Create a Stock Item and add Purchase Vouchers.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
