import React, { useState, useEffect } from 'react';
import { useERP } from '../context/ERPContext';
import type { VoucherItem, VoucherType } from '../types/erp';
import { Plus, Trash2, Printer, ArrowLeft, Save } from 'lucide-react';

interface VoucherEntryProps {
  initialType?: VoucherType;
  onClose: () => void;
}

interface ItemRow {
  itemId: string;
  quantity: number;
  rate: number;
}

export const VoucherEntry: React.FC<VoucherEntryProps> = ({ initialType = 'SALES', onClose }) => {
  const { 
    activeCompany, 
    ledgers, 
    stockItems, 
    addVoucher 
  } = useERP();

  const [type, setType] = useState<VoucherType>(initialType);
  const [date, setDate] = useState(() => new Date().toISOString().substring(0, 10));
  const [partyLedgerId, setPartyLedgerId] = useState('');
  const [narration, setNarration] = useState('');
  const [rows, setRows] = useState<ItemRow[]>([{ itemId: '', quantity: 1, rate: 0 }]);
  const [error, setError] = useState('');
  const [savedVoucher, setSavedVoucher] = useState<any>(null); // For displaying the generated invoice

  // F8/F9 Key Listeners to switch voucher types
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      if (savedVoucher) return; // Don't switch if print preview is active

      if (e.key === 'F8') {
        e.preventDefault();
        setType('SALES');
        setPartyLedgerId('');
        setRows([{ itemId: '', quantity: 1, rate: 0 }]);
        setError('');
      } else if (e.key === 'F9') {
        e.preventDefault();
        setType('PURCHASE');
        setPartyLedgerId('');
        setRows([{ itemId: '', quantity: 1, rate: 0 }]);
        setError('');
      }
    };

    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [savedVoucher]);

  // Set default party ledger when type or ledgers change
  useEffect(() => {
    const partyGroup = type === 'SALES' ? 'Sundry Debtors' : 'Sundry Creditors';
    const filteredLedgers = ledgers.filter(l => l.group === partyGroup);
    if (filteredLedgers.length > 0) {
      setPartyLedgerId(filteredLedgers[0].id);
    } else {
      setPartyLedgerId('');
    }
  }, [type, ledgers]);

  const partyGroup = type === 'SALES' ? 'Sundry Debtors' : 'Sundry Creditors';
  const filteredPartyLedgers = ledgers.filter(l => l.group === partyGroup);
  


  const handleItemChange = (index: number, itemId: string) => {
    const selectedItem = stockItems.find(i => i.id === itemId);
    const newRows = [...rows];
    newRows[index].itemId = itemId;
    if (selectedItem) {
      newRows[index].rate = type === 'SALES' ? selectedItem.salesRate : selectedItem.purchaseRate;
    }
    setRows(newRows);
  };

  const handleRowValueChange = (index: number, field: 'quantity' | 'rate', value: number) => {
    const newRows = [...rows];
    newRows[index][field] = value;
    setRows(newRows);
  };

  const addRow = () => {
    setRows([...rows, { itemId: '', quantity: 1, rate: 0 }]);
  };

  const removeRow = (index: number) => {
    if (rows.length === 1) return;
    setRows(rows.filter((_, i) => i !== index));
  };

  // Live Calculations
  const activeParty = ledgers.find(l => l.id === partyLedgerId);
  const isInterState = activeCompany && activeParty?.state && 
    activeCompany.state.trim().toLowerCase() !== activeParty.state.trim().toLowerCase();

  let subtotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

  const calculatedItems = rows.map(row => {
    const item = stockItems.find(i => i.id === row.itemId);
    const amt = row.quantity * row.rate;
    subtotal += amt;

    const rateGst = item ? item.gstRate : 18;
    let cgst = 0, sgst = 0, igst = 0;

    if (item) {
      if (isInterState) {
        igst = (amt * rateGst) / 100;
      } else {
        cgst = (amt * (rateGst / 2)) / 100;
        sgst = (amt * (rateGst / 2)) / 100;
      }
    }

    cgstTotal += cgst;
    sgstTotal += sgst;
    igstTotal += igst;

    return {
      itemId: row.itemId,
      name: item ? item.name : 'Unknown Item',
      quantity: row.quantity,
      rate: row.rate,
      amount: amt,
      gstRate: rateGst,
      cgst,
      sgst,
      igst,
      total: amt + cgst + sgst + igst
    };
  });

  const taxTotal = cgstTotal + sgstTotal + igstTotal;
  const netTotal = subtotal + taxTotal;

  const handleSaveVoucher = () => {
    if (!partyLedgerId) {
      setError('Please select a Party Ledger');
      return;
    }

    const invalidRow = rows.find(r => !r.itemId || r.quantity <= 0 || r.rate <= 0);
    if (invalidRow) {
      setError('Please ensure all items are selected, and quantity/rate are greater than 0');
      return;
    }

    // Verify stock availability for Sales Vouchers
    if (type === 'SALES') {
      for (const row of rows) {
        const item = stockItems.find(i => i.id === row.itemId);
        if (item && item.quantityOnHand < row.quantity) {
          setError(`Insufficient stock for item: ${item.name}. Available: ${item.quantityOnHand} ${item.unitId}`);
          return;
        }
      }
    }

    // Map item rows to VoucherItems
    const voucherItems: VoucherItem[] = calculatedItems.map(ci => ({
      itemId: ci.itemId,
      name: ci.name,
      quantity: ci.quantity,
      rate: ci.rate,
      amount: ci.amount,
      gstRate: ci.gstRate,
      cgst: ci.cgst,
      sgst: ci.sgst,
      igst: ci.igst,
      total: ci.total
    }));

    try {
      const vch = addVoucher({
        date,
        type,
        partyLedgerId,
        narration: narration.trim(),
        items: voucherItems,
        amount: subtotal
      });

      setSavedVoucher(vch);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Error saving voucher');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // INVOICE PREVIEW VIEW AFTER SAVING
  if (savedVoucher) {
    const party = ledgers.find(l => l.id === savedVoucher.partyLedgerId);
    
    return (
      <div className="flex-1 p-6 bg-slate-950/20">
        <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4 no-print">
          <div className="flex items-center gap-3">
            <button 
              onClick={onClose}
              className="rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition cursor-pointer"
            >
              Back to Gateway (Esc)
            </button>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 shadow transition cursor-pointer"
            >
              <Printer size={16} />
              <span>Print Invoice (Ctrl + P)</span>
            </button>
          </div>
        </div>

        {/* Invoice Layout Optimized for Printing */}
        <div className="mx-auto max-w-3xl border border-slate-800 bg-slate-900 p-8 rounded-lg shadow-xl text-slate-100 print-container print-shadow-none">
          {/* Header */}
          <div className="text-center border-b border-slate-700 pb-4 mb-6">
            <h1 className="text-2xl font-bold tracking-wider text-emerald-400 print:text-black">
              {type === 'SALES' ? 'TAX INVOICE' : 'PURCHASE ENTRY'}
            </h1>
            <p className="text-sm font-semibold mt-1 print:text-black">{activeCompany?.name}</p>
            <p className="text-xs text-slate-400 print:text-black">{activeCompany?.address}</p>
            <p className="text-xs text-slate-400 font-mono mt-1 print:text-black">
              GSTIN: <span className="font-semibold text-slate-200">{activeCompany?.gstin}</span> | State: {activeCompany?.state}
            </p>
          </div>

          {/* Parties Meta */}
          <div className="grid grid-cols-2 gap-6 text-sm border-b border-slate-700 pb-4 mb-6">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">
                {type === 'SALES' ? 'Bill To' : 'Supplier Details'}
              </p>
              <p className="font-bold text-slate-200 mt-1 print:text-black">{party?.name}</p>
              <p className="text-slate-400 print:text-black text-xs mt-1">{party?.address || 'No Address'}</p>
              <p className="text-slate-400 print:text-black text-xs font-mono mt-1">
                GSTIN: <span className="text-slate-300 font-semibold">{party?.gstin || 'URD (Unregistered)'}</span>
              </p>
              <p className="text-slate-400 print:text-black text-xs">State: {party?.state}</p>
            </div>
            <div className="text-right font-mono">
              <p className="text-xs font-semibold text-slate-500 uppercase">Document Info</p>
              <p className="mt-1">
                <span className="text-slate-400">Voucher No:</span> <span className="font-bold text-emerald-400 print:text-black">{savedVoucher.voucherNo}</span>
              </p>
              <p>
                <span className="text-slate-400">Date:</span> <span className="font-semibold text-slate-200 print:text-black">{savedVoucher.date}</span>
              </p>
              <p>
                <span className="text-slate-400">Transaction:</span> <span className="font-semibold text-slate-200 print:text-black">{savedVoucher.type}</span>
              </p>
            </div>
          </div>

          {/* Items Table */}
          <table className="w-full text-left border-collapse border border-slate-800 text-sm mb-6">
            <thead>
              <tr className="bg-slate-950/60 print-bg-gray print:text-black">
                <th className="border border-slate-800 p-2 font-bold text-slate-400">#</th>
                <th className="border border-slate-800 p-2 font-bold text-slate-400">Description of Goods</th>
                <th className="border border-slate-800 p-2 font-bold text-slate-400 text-right">Quantity</th>
                <th className="border border-slate-800 p-2 font-bold text-slate-400 text-right">Rate</th>
                <th className="border border-slate-800 p-2 font-bold text-slate-400 text-right">Tax %</th>
                <th className="border border-slate-800 p-2 font-bold text-slate-400 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {savedVoucher.items?.map((item: any, idx: number) => (
                <tr key={idx} className="border-b border-slate-800 print:text-black">
                  <td className="border border-slate-800 p-2 font-mono">{idx + 1}</td>
                  <td className="border border-slate-800 p-2 font-semibold text-slate-200 print:text-black">{item.name}</td>
                  <td className="border border-slate-800 p-2 text-right font-mono">{item.quantity}</td>
                  <td className="border border-slate-800 p-2 text-right font-mono">₹{item.rate.toFixed(2)}</td>
                  <td className="border border-slate-800 p-2 text-right font-mono">{item.gstRate}%</td>
                  <td className="border border-slate-800 p-2 text-right font-mono">₹{item.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Calculation Breakdown */}
          <div className="flex justify-end mb-6">
            <div className="w-80 space-y-2 text-sm font-mono border-t border-slate-800 pt-3">
              <div className="flex justify-between">
                <span className="text-slate-400">Subtotal:</span>
                <span className="text-slate-200 print:text-black">₹{savedVoucher.amount.toFixed(2)}</span>
              </div>
              
              {savedVoucher.cgstTotal > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">CGST Total:</span>
                  <span className="text-slate-200 print:text-black">₹{savedVoucher.cgstTotal.toFixed(2)}</span>
                </div>
              )}
              {savedVoucher.sgstTotal > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">SGST Total:</span>
                  <span className="text-slate-200 print:text-black">₹{savedVoucher.sgstTotal.toFixed(2)}</span>
                </div>
              )}
              {savedVoucher.igstTotal > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">IGST Total:</span>
                  <span className="text-slate-200 print:text-black">₹{savedVoucher.igstTotal.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-xs border-b border-slate-800 pb-2">
                <span className="text-slate-400">Total Tax:</span>
                <span className="text-slate-200 print:text-black">₹{savedVoucher.taxAmount.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-base font-bold text-emerald-400 border-b-2 border-emerald-500/20 pb-1 print:text-black print:border-black">
                <span>Grand Total:</span>
                <span>₹{savedVoucher.netAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Narration */}
          {savedVoucher.narration && (
            <div className="border border-slate-800 p-3 bg-slate-950/30 rounded text-sm print:text-black">
              <span className="text-xs font-semibold text-slate-500 block uppercase">Narration:</span>
              <p className="text-slate-300 print:text-black font-medium italic mt-0.5">"{savedVoucher.narration}"</p>
            </div>
          )}

          {/* Declaration */}
          <div className="mt-8 grid grid-cols-2 gap-4 text-[10px] text-slate-500 border-t border-slate-850 pt-4 print:text-black">
            <div>
              <p className="font-semibold uppercase">Declaration:</p>
              <p>We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.</p>
            </div>
            <div className="text-right flex flex-col justify-end items-end h-16">
              <p className="font-semibold uppercase">For {activeCompany?.name}</p>
              <p className="mt-auto border-t border-slate-600 w-32 text-center pt-1 text-[8px] uppercase">Authorized Signatory</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6">
      {/* Top Header */}
      <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose}
            className="rounded bg-slate-800 p-1.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition cursor-pointer"
            title="Go Back (Esc)"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-3 py-1 rounded text-white ${
              type === 'SALES' ? 'bg-emerald-600' : 'bg-sky-600'
            }`}>
              {type === 'SALES' ? 'SALES / CUSTOMER BILL (F8)' : 'PURCHASE / INDIRECT STOCK ENTRY (F9)'}
            </span>
          </div>
        </div>
        <div className="text-xs text-slate-500 font-semibold space-x-3">
          <span>Press <kbd className="bg-slate-800 px-2 py-0.5 rounded text-emerald-400">F8</kbd> for Sales</span>
          <span>Press <kbd className="bg-slate-800 px-2 py-0.5 rounded text-sky-400">F9</kbd> for Purchase</span>
          <span>Press <kbd className="bg-slate-800 px-2 py-0.5 rounded text-rose-400">Esc</kbd> to Quit</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main Entry Panel */}
        <div className="col-span-2 space-y-4">
          <div className="border border-emerald-800/40 bg-slate-900/60 p-6 rounded-lg shadow-xl">
            {error && (
              <div className="mb-4 bg-rose-950/50 border border-rose-900 text-rose-300 px-4 py-2 rounded text-sm font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={e => e.preventDefault()} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">
                    {type === 'SALES' ? 'Party A/c Name (Debtor) *' : 'Party A/c Name (Creditor) *'}
                  </label>
                  <select
                    value={partyLedgerId}
                    onChange={e => setPartyLedgerId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 font-semibold"
                    required
                    autoFocus
                  >
                    <option value="" disabled>Select Party Ledger</option>
                    {filteredPartyLedgers.map(l => (
                      <option key={l.id} value={l.id}>{l.name} {l.state ? `(${l.state})` : ''}</option>
                    ))}
                    {filteredPartyLedgers.length === 0 && (
                      <option value="" disabled>No ledgers found. Create one first!</option>
                    )}
                  </select>
                  {activeParty && (
                    <div className="mt-1 text-[11px] text-slate-500 font-semibold flex justify-between">
                      <span>GSTIN: {activeParty.gstin || 'Unregistered'}</span>
                      <span>Outstanding Bal: ₹{activeParty.currentBalance.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Date *</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 font-mono"
                    required
                  />
                </div>
              </div>

              {/* Items Table */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">Item Details (Goods / Stock)</label>
                <div className="border border-slate-850 rounded overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 font-bold border-b border-slate-850">
                        <th className="p-3 w-8">#</th>
                        <th className="p-3">Name of Item</th>
                        <th className="p-3 w-28 text-right">Quantity</th>
                        <th className="p-3 w-32 text-right">Rate (₹)</th>
                        <th className="p-3 w-32 text-right">Amount (₹)</th>
                        <th className="p-3 w-10 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850/50 bg-slate-950/20">
                      {rows.map((row, idx) => {
                        const stockItem = stockItems.find(i => i.id === row.itemId);
                        const amt = row.quantity * row.rate;

                        return (
                          <tr key={idx} className="hover:bg-slate-900/30">
                            <td className="p-3 font-mono text-slate-500 text-center">{idx + 1}</td>
                            <td className="p-2">
                              <select
                                value={row.itemId}
                                onChange={e => handleItemChange(idx, e.target.value)}
                                className="w-full bg-slate-950 border border-slate-900 rounded p-1 text-slate-100 focus:outline-none"
                              >
                                <option value="" disabled>Select Item</option>
                                {stockItems.map(item => (
                                  <option key={item.id} value={item.id}>
                                    {item.name} (SKU: {item.sku}) - {item.quantityOnHand} avl
                                  </option>
                                ))}
                              </select>
                              {stockItem && (
                                <div className="text-[9px] text-slate-500 ml-1 mt-0.5">
                                  SKU: {stockItem.sku} | Tax: {stockItem.gstRate}% GST | Unit: {stockItem.unitId}
                                </div>
                              )}
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                value={row.quantity}
                                onChange={e => handleRowValueChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                                className="w-full bg-slate-950 border border-slate-900 rounded p-1 text-right font-mono"
                                min="1"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                value={row.rate}
                                onChange={e => handleRowValueChange(idx, 'rate', parseFloat(e.target.value) || 0)}
                                className="w-full bg-slate-950 border border-slate-900 rounded p-1 text-right font-mono"
                                min="0"
                                step="0.01"
                              />
                            </td>
                            <td className="p-3 text-right font-mono text-slate-300 font-semibold">
                              ₹{amt.toFixed(2)}
                            </td>
                            <td className="p-2 text-center">
                              <button
                                type="button"
                                onClick={() => removeRow(idx)}
                                className="text-slate-500 hover:text-rose-500 transition cursor-pointer"
                                disabled={rows.length === 1}
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 flex justify-start">
                  <button
                    type="button"
                    onClick={addRow}
                    className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-1.5 rounded text-xs transition cursor-pointer"
                  >
                    <Plus size={12} />
                    <span>Add Item Line</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Narration (Comments)</label>
                <textarea
                  value={narration}
                  onChange={e => setNarration(e.target.value)}
                  placeholder="Being goods sold / purchased..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-4 py-2 rounded text-sm transition cursor-pointer"
                >
                  Quit Voucher
                </button>
                <button
                  type="button"
                  onClick={handleSaveVoucher}
                  className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-2 rounded text-sm shadow transition cursor-pointer"
                >
                  <Save size={16} />
                  <span>Save & Print Invoice (Enter)</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Live Calculation / Tax Computation Panel */}
        <div className="col-span-1 border border-emerald-800/20 bg-slate-900/40 p-6 rounded-lg h-fit space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">
            Tax Computation Details
          </h3>

          <div className="space-y-3 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-500">Gross Total (Taxable):</span>
              <span className="text-slate-300 font-semibold">₹{subtotal.toFixed(2)}</span>
            </div>

            <div className="border-t border-slate-850/50 my-2 pt-2 space-y-2">
              {isInterState ? (
                <div className="flex justify-between text-amber-500">
                  <span>IGST Total (Inter-State):</span>
                  <span>₹{igstTotal.toFixed(2)}</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-emerald-500">
                    <span>CGST Total (9% or half):</span>
                    <span>₹{cgstTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-500">
                    <span>SGST Total (9% or half):</span>
                    <span>₹{sgstTotal.toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-between border-t border-slate-800 pt-2 text-sm font-semibold">
              <span className="text-slate-400">Total Tax Amount:</span>
              <span className="text-slate-300">₹{taxTotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between border-t-2 border-emerald-800/40 pt-3 text-base font-bold text-emerald-400">
              <span>Grand Total:</span>
              <span>₹{netTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="rounded-lg bg-slate-950/60 p-4 border border-slate-850 text-[11px] text-slate-400 leading-relaxed font-semibold">
            <span className="text-emerald-400 uppercase block mb-1 text-[10px]">Tax Engine Status:</span>
            {isInterState ? (
              <span className="text-amber-500 font-bold block">
                INTER-STATE ROUTE (IGST) DETECTED
              </span>
            ) : (
              <span className="text-emerald-500 font-bold block">
                INTRA-STATE ROUTE (CGST + SGST) DETECTED
              </span>
            )}
            <span className="block mt-1 text-[10px] text-slate-500">
              Tax computed based on Company state ({activeCompany?.state || 'N/A'}) and Party state ({activeParty?.state || 'N/A'}).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
