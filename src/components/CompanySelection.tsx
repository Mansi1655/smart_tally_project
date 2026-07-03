import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import type { Company } from '../types/erp';
import { Building, Plus, Trash2, Edit, Check } from 'lucide-react';
import { useKeyboardMenu } from '../hooks/useKeyboardNav';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 
  'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir', 'Ladakh'
];

interface CompanySelectionProps {
  onCompanySelected: () => void;
}

export const CompanySelection: React.FC<CompanySelectionProps> = ({ onCompanySelected }) => {
  const { companies, createCompany, updateCompany, deleteCompany, selectCompany } = useERP();
  
  const [view, setView] = useState<'SELECT' | 'CREATE' | 'ALTER'>('SELECT');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [fyStart, setFyStart] = useState('2026-04-01');
  const [fyEnd, setFyEnd] = useState('2027-03-31');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  
  const [error, setError] = useState('');

  // Setup form with company details if altering
  const loadCompanyToForm = (company: Company) => {
    setName(company.name);
    setAddress(company.address);
    setGstin(company.gstin);
    setState(company.state);
    setFyStart(company.financialYearStart);
    setFyEnd(company.financialYearEnd);
    setPhone(company.phone || '');
    setEmail(company.email || '');
  };

  const clearForm = () => {
    setName('');
    setAddress('');
    setGstin('');
    setState('Maharashtra');
    setFyStart('2026-04-01');
    setFyEnd('2027-03-31');
    setPhone('');
    setEmail('');
    setError('');
    setEditingId(null);
  };

  // Keyboard navigation for Selection Menu
  const selectOptions = [
    ...companies.map(c => ({
      label: `${c.name} (FY ${c.financialYearStart.substring(0,4)}-${c.financialYearEnd.substring(2,4)}) - GSTIN: ${c.gstin}`,
      shortcut: c.name[0] || 'X',
      action: () => {
        selectCompany(c.id);
        onCompanySelected();
      }
    })),
    ...(companies.length < 5 ? [{
      label: 'Create Company',
      shortcut: 'C',
      action: () => {
        clearForm();
        setView('CREATE');
      }
    }] : []),
    ...(companies.length > 0 ? [{
      label: 'Alter Company Details',
      shortcut: 'A',
      action: () => {
        setView('ALTER');
      }
    }] : [])
  ];

  const { selectedIndex } = useKeyboardMenu(selectOptions, view === 'SELECT');

  // Keyboard navigation for Alter Menu
  const alterOptions = companies.map(c => ({
    label: `Alter: ${c.name}`,
    shortcut: c.name[0] || 'Y',
    action: () => {
      loadCompanyToForm(c);
      setEditingId(c.id);
      setView('CREATE'); // uses same form
    }
  }));
  
  const { selectedIndex: alterIndex } = useKeyboardMenu(
    alterOptions, 
    view === 'ALTER',
    () => setView('SELECT')
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address || !gstin || !state) {
      setError('Please fill in all mandatory fields (Name, Address, GSTIN, State)');
      return;
    }

    if (gstin.length !== 15) {
      setError('GSTIN must be a 15-character alphanumeric ID (e.g. 27AAAAA1111A1Z1)');
      return;
    }

    if (view === 'CREATE' && !editingId) {
      if (companies.length >= 5) {
        setError('Maximum of 5 companies limit reached. Delete an existing company first.');
        return;
      }
      const newComp = createCompany({
        name,
        address,
        gstin,
        state,
        financialYearStart: fyStart,
        financialYearEnd: fyEnd,
        phone,
        email
      });
      selectCompany(newComp.id);
      onCompanySelected();
    } else if (editingId) {
      updateCompany(editingId, {
        name,
        address,
        gstin,
        state,
        financialYearStart: fyStart,
        financialYearEnd: fyEnd,
        phone,
        email
      });
      setView('SELECT');
      clearForm();
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this company? All its transactions, stock items, and ledgers will be permanently removed.")) {
      deleteCompany(id);
      setView('SELECT');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
      <div className="w-full max-w-2xl border-2 border-emerald-800 bg-slate-900 shadow-2xl rounded-lg overflow-hidden">
        {/* Title Bar */}
        <div className="flex items-center justify-between bg-emerald-950 px-6 py-4 border-b-2 border-emerald-800">
          <div className="flex items-center gap-3">
            <Building className="text-emerald-400" size={24} />
            <h1 className="text-xl font-bold tracking-wider text-slate-100">SmartERP</h1>
          </div>
          <div className="text-xs bg-emerald-900 text-emerald-300 px-3 py-1 rounded-full font-semibold border border-emerald-700">
            {view === 'SELECT' && 'SELECT COMPANY'}
            {view === 'ALTER' && 'ALTER COMPANY'}
            {view === 'CREATE' && (editingId ? 'ALTER COMPANY FORM' : 'CREATE COMPANY FORM')}
          </div>
        </div>

        {/* SELECT VIEW */}
        {view === 'SELECT' && (
          <div className="p-6">
            <div className="mb-4 text-sm text-slate-400 font-medium">
              Use <kbd className="bg-slate-800 px-2 py-0.5 rounded text-emerald-400 border border-slate-700">↓</kbd> / <kbd className="bg-slate-800 px-2 py-0.5 rounded text-emerald-400 border border-slate-700">↑</kbd> arrow keys to highlight, <kbd className="bg-slate-800 px-2 py-0.5 rounded text-emerald-400 border border-slate-700">Enter</kbd> to select. Or press the highlighted <span className="shortcut-key">S</span>hortcut letter.
            </div>

            <div className="border border-slate-800 rounded overflow-hidden bg-slate-950/40">
              {selectOptions.map((opt, idx) => {
                const isSelected = idx === selectedIndex;
                const isAction = opt.shortcut === 'C' || opt.shortcut === 'A';
                
                // Highlight the shortcut key in the label
                const renderLabel = () => {
                  const shortcutChar = opt.shortcut;
                  const labelStr = opt.label;
                  const matchIdx = labelStr.toLowerCase().indexOf(shortcutChar.toLowerCase());
                  if (matchIdx !== -1) {
                    return (
                      <>
                        {labelStr.substring(0, matchIdx)}
                        <span className="shortcut-key">{labelStr.substring(matchIdx, matchIdx + 1)}</span>
                        {labelStr.substring(matchIdx + 1)}
                      </>
                    );
                  }
                  return labelStr;
                };

                return (
                  <div
                    key={idx}
                    onClick={opt.action}
                    className={`flex items-center justify-between px-6 py-4 cursor-pointer transition border-b border-slate-850 last:border-b-0 ${
                      isSelected ? 'tally-selected text-white' : 'text-slate-300 hover:bg-slate-850'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {isAction ? (
                        opt.shortcut === 'C' ? <Plus size={16} className="text-emerald-500" /> : <Edit size={16} className="text-cyan-500" />
                      ) : (
                        <Building size={16} className="text-slate-400" />
                      )}
                      <span className="font-medium text-sm">{renderLabel()}</span>
                    </div>
                    {isSelected && <Check size={16} className="text-emerald-500" />}
                  </div>
                );
              })}
            </div>
            
            {companies.length === 0 && (
              <div className="text-center py-8 text-slate-500 text-sm">
                No companies created yet. Press <span className="shortcut-key">C</span> to create your first company.
              </div>
            )}
          </div>
        )}

        {/* ALTER SELECTION VIEW */}
        {view === 'ALTER' && (
          <div className="p-6">
            <div className="mb-4 text-sm text-slate-400 flex items-center justify-between">
              <span>Select a company to alter, or press <kbd className="bg-slate-800 px-2 py-0.5 rounded text-rose-400 border border-slate-700">ESC</kbd> to go back.</span>
              <button 
                onClick={() => setView('SELECT')}
                className="text-xs bg-slate-800 text-slate-400 px-3 py-1 rounded hover:bg-slate-700 transition cursor-pointer"
              >
                Go Back
              </button>
            </div>

            <div className="border border-slate-800 rounded bg-slate-950/40">
              {alterOptions.map((opt, idx) => {
                const isSelected = idx === alterIndex;
                const company = companies[idx];
                
                return (
                  <div
                    key={company.id}
                    onClick={opt.action}
                    className={`flex items-center justify-between px-6 py-4 cursor-pointer transition border-b border-slate-850 last:border-b-0 ${
                      isSelected ? 'tally-selected text-white' : 'text-slate-300 hover:bg-slate-850'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Building size={16} className="text-slate-400" />
                      <span className="font-medium text-sm">{company.name}</span>
                    </div>
                    <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={opt.action}
                        className="p-1 hover:text-cyan-400 text-slate-400 transition cursor-pointer"
                        title="Edit Details"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={(e) => handleDelete(company.id, e)}
                        className="p-1 hover:text-rose-500 text-slate-400 transition cursor-pointer"
                        title="Delete Company"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CREATE / ALTER FORM VIEW */}
        {view === 'CREATE' && (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="bg-rose-950/50 border border-rose-800 text-rose-300 px-4 py-2 rounded text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1">Company Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Apex Technologies Pvt Ltd"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  required
                  autoFocus
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1">Address *</label>
                <textarea
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="Street, City, State, ZIP Code"
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">GSTIN Number (15-digit) *</label>
                <input
                  type="text"
                  value={gstin}
                  onChange={e => setGstin(e.target.value.toUpperCase())}
                  placeholder="27AAAAA1111A1Z1"
                  maxLength={15}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 uppercase font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">State *</label>
                <select
                  value={state}
                  onChange={e => setState(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  required
                >
                  {INDIAN_STATES.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Financial Year Start *</label>
                <input
                  type="date"
                  value={fyStart}
                  onChange={e => setFyStart(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Financial Year End *</label>
                <input
                  type="date"
                  value={fyEnd}
                  onChange={e => setFyEnd(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="contact@company.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setView('SELECT');
                  clearForm();
                }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-5 py-2 rounded text-sm transition cursor-pointer"
              >
                Cancel (Esc)
              </button>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-2 rounded text-sm shadow transition cursor-pointer tally-save-btn"
              >
                {editingId ? 'Save Changes (Enter)' : 'Create Company (Enter)'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
