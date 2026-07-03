import React, { useState, useEffect } from 'react';
import { useERP } from '../context/ERPContext';
import type { LedgerGroup } from '../types/erp';
import { useFormKeyboard } from '../hooks/useKeyboardNav';
import { ArrowLeft, User, Truck, Package } from 'lucide-react';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 
  'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir', 'Ladakh'
];

interface LedgerFormProps {
  type: 'CUSTOMER' | 'SUPPLIER' | 'STOCK_ITEM';
  editId?: string; // If editing an existing item/ledger
  onClose: () => void;
}

export const LedgerForm: React.FC<LedgerFormProps> = ({ type, editId, onClose }) => {
  const { 
    ledgers, 
    stockItems, 
    units, 
    addLedger, 
    updateLedger, 
    addStockItem, 
    updateStockItem 
  } = useERP();

  const [error, setError] = useState('');

  // Fields for Customer / Supplier
  const [name, setName] = useState('');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState('Maharashtra');

  // Fields for Stock Item
  const [sku, setSku] = useState('');
  const [unitId, setUnitId] = useState('PCS');
  const [purchaseRate, setPurchaseRate] = useState('0');
  const [salesRate, setSalesRate] = useState('0');
  const [openingQty, setOpeningQty] = useState('0');
  const [gstRate, setGstRate] = useState('18');

  // Load existing data for Edit Mode
  useEffect(() => {
    if (editId) {
      if (type === 'STOCK_ITEM') {
        const item = stockItems.find(i => i.id === editId);
        if (item) {
          setName(item.name);
          setSku(item.sku);
          setUnitId(item.unitId);
          setPurchaseRate(String(item.purchaseRate));
          setSalesRate(String(item.salesRate));
          setOpeningQty(String(item.openingQty));
          setGstRate(String(item.gstRate));
        }
      } else {
        const ledger = ledgers.find(l => l.id === editId);
        if (ledger) {
          setName(ledger.name);
          setOpeningBalance(String(ledger.openingBalance));
          setAddress(ledger.address || '');
          setGstin(ledger.gstin || '');
          setPhone(ledger.phone || '');
          setEmail(ledger.email || '');
          setState(ledger.state || 'Maharashtra');
        }
      }
    }
  }, [editId, type, ledgers, stockItems]);

  const handleSave = () => {
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    if (type === 'STOCK_ITEM') {
      if (!sku.trim()) {
        setError('SKU is required');
        return;
      }
      
      const itemPayload = {
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        unitId,
        purchaseRate: parseFloat(purchaseRate) || 0,
        salesRate: parseFloat(salesRate) || 0,
        openingQty: parseFloat(openingQty) || 0,
        gstRate: parseInt(gstRate) || 0
      };

      if (editId) {
        updateStockItem(editId, itemPayload);
      } else {
        addStockItem(itemPayload);
      }
    } else {
      // Customer / Supplier
      const ledgerGroup: LedgerGroup = type === 'CUSTOMER' ? 'Sundry Debtors' : 'Sundry Creditors';
      
      if (gstin && gstin.length !== 15) {
        setError('GSTIN must be empty or exactly 15 characters');
        return;
      }

      const ledgerPayload = {
        name: name.trim(),
        group: ledgerGroup,
        openingBalance: parseFloat(openingBalance) || 0,
        address: address.trim(),
        gstin: gstin.trim().toUpperCase(),
        phone: phone.trim(),
        email: email.trim(),
        state
      };

      if (editId) {
        updateLedger(editId, ledgerPayload);
      } else {
        addLedger(ledgerPayload);
      }
    }

    onClose();
  };

  // Keyboard navigation for advancing input elements with Enter
  useFormKeyboard(handleSave, onClose, true);

  const titlePrefix = editId ? 'ALTER' : 'CREATE';
  let title = '';
  let icon = <User className="text-emerald-500" />;

  if (type === 'CUSTOMER') {
    title = `${titlePrefix} CUSTOMER LEDGER`;
    icon = <User className="text-emerald-400" />;
  } else if (type === 'SUPPLIER') {
    title = `${titlePrefix} SUPPLIER LEDGER`;
    icon = <Truck className="text-cyan-400" />;
  } else {
    title = `${titlePrefix} STOCK ITEM`;
    icon = <Package className="text-amber-400" />;
  }

  return (
    <div className="flex-1 p-6">
      {/* Top bar */}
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
            {icon}
            <h2 className="text-lg font-bold tracking-wider text-slate-100">{title}</h2>
          </div>
        </div>
        <div className="text-xs text-slate-500 font-semibold">
          Use <kbd className="bg-slate-800 px-2 py-0.5 rounded text-emerald-400 border border-slate-700">Enter</kbd> to move fields, <kbd className="bg-slate-800 px-2 py-0.5 rounded text-rose-400 border border-slate-700">Esc</kbd> to cancel
        </div>
      </div>

      <div className="mx-auto max-w-xl border border-emerald-800/40 bg-slate-900/60 p-6 rounded-lg shadow-xl">
        {error && (
          <div className="mb-4 bg-rose-950/50 border border-rose-900 text-rose-300 px-4 py-2 rounded text-sm">
            {error}
          </div>
        )}

        <form onSubmit={e => e.preventDefault()} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              {type === 'STOCK_ITEM' ? 'Item Name *' : 'Ledger Name *'}
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={type === 'STOCK_ITEM' ? 'e.g. Dell Wireless Mouse' : 'e.g. Globex Retailers'}
              className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 font-medium"
              required
              autoFocus
            />
          </div>

          {/* STOCK ITEM FIELDS */}
          {type === 'STOCK_ITEM' ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">SKU / Code *</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={e => setSku(e.target.value)}
                    placeholder="MS-001"
                    className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 font-mono uppercase"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Unit of Measure *</label>
                  <select
                    value={unitId}
                    onChange={e => setUnitId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600"
                  >
                    {units.map(u => (
                      <option key={u.id} value={u.symbol}>{u.symbol} - {u.formalName}</option>
                    ))}
                    {units.length === 0 && (
                      <option value="PCS">PCS - Pieces</option>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Purchase Rate (₹)</label>
                  <input
                    type="number"
                    value={purchaseRate}
                    onChange={e => setPurchaseRate(e.target.value)}
                    placeholder="0"
                    min="0"
                    step="0.01"
                    className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Sales Rate (₹)</label>
                  <input
                    type="number"
                    value={salesRate}
                    onChange={e => setSalesRate(e.target.value)}
                    placeholder="0"
                    min="0"
                    step="0.01"
                    className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Opening Stock Quantity</label>
                  <input
                    type="number"
                    value={openingQty}
                    onChange={e => setOpeningQty(e.target.value)}
                    placeholder="0"
                    min="0"
                    className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">GST Rate (%)</label>
                  <select
                    value={gstRate}
                    onChange={e => setGstRate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="0">0% (Exempt)</option>
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18% (Standard)</option>
                    <option value="28">28%</option>
                  </select>
                </div>
              </div>
            </>
          ) : (
            /* CUSTOMER / SUPPLIER FIELDS */
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Opening Balance (₹)</label>
                  <input
                    type="number"
                    value={openingBalance}
                    onChange={e => setOpeningBalance(e.target.value)}
                    placeholder="0"
                    className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">State (for GST Route) *</label>
                  <select
                    value={state}
                    onChange={e => setState(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600"
                  >
                    {INDIAN_STATES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">GSTIN Number (15-digit)</label>
                <input
                  type="text"
                  value={gstin}
                  onChange={e => setGstin(e.target.value.toUpperCase())}
                  placeholder="27BBBBB2222B2Z2"
                  maxLength={15}
                  className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Billing Address</label>
                <textarea
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="Street details..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="contact@gmail.com"
                    className="w-full bg-slate-950 border border-slate-850 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </>
          )}

          {/* Buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-4 py-2 rounded text-sm transition cursor-pointer"
            >
              Cancel (Esc)
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-2 rounded text-sm shadow transition cursor-pointer tally-save-btn"
            >
              Save Master (Enter)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
