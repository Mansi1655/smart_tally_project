import React, { useState, useEffect } from 'react';
import { useERP } from '../context/ERPContext';
import { useKeyboardMenu } from '../hooks/useKeyboardNav';
import { LedgerForm } from './LedgerForm';
import { VoucherEntry } from './VoucherEntry';
import { Reports } from './Reports';
import type { VoucherType } from '../types/erp';
import { 
  Building, Calendar, 
  ArrowRight, Trash2, Edit,
  ArrowLeft
} from 'lucide-react';

interface GatewayProps {
  onSwitchCompany: () => void;
}

type SubView = 
  | 'MAIN'
  | 'CREATE_CUSTOMER'
  | 'CREATE_SUPPLIER'
  | 'CREATE_STOCK'
  | 'ALTER_MASTERS_LIST'
  | 'VOUCHER_ENTRY'
  | 'REPORTS';

export const Gateway: React.FC<GatewayProps> = ({ onSwitchCompany }) => {
  const { activeCompany, ledgers, stockItems, vouchers, deleteLedger, deleteStockItem } = useERP();
  
  const [subView, setSubView] = useState<SubView>('MAIN');
  const [voucherType, setVoucherType] = useState<VoucherType>('SALES');
  const [reportTab, setReportTab] = useState<'TRIAL' | 'PL' | 'BALANCE' | 'STOCK'>('TRIAL');
  
  // Altering state
  const [alterType, setAlterType] = useState<'CUSTOMER' | 'SUPPLIER' | 'STOCK_ITEM'>('CUSTOMER');
  const [editId, setEditId] = useState<string | undefined>(undefined);

  // Global Hotkey Listeners for Sidebar functions
  useEffect(() => {
    const handleGlobalHotkeys = (e: KeyboardEvent) => {
      // Escape returns to main gateway dashboard if in a sub-view
      if (e.key === 'Escape' && subView !== 'MAIN') {
        e.preventDefault();
        setSubView('MAIN');
        setEditId(undefined);
        return;
      }

      // F1 switches company
      if (e.key === 'F1') {
        e.preventDefault();
        onSwitchCompany();
        return;
      }

      // F8 opens Sales Voucher
      if (e.key === 'F8') {
        e.preventDefault();
        setVoucherType('SALES');
        setSubView('VOUCHER_ENTRY');
        return;
      }

      // F9 opens Purchase Voucher
      if (e.key === 'F9') {
        e.preventDefault();
        setVoucherType('PURCHASE');
        setSubView('VOUCHER_ENTRY');
        return;
      }
    };

    window.addEventListener('keydown', handleGlobalHotkeys);
    return () => window.removeEventListener('keydown', handleGlobalHotkeys);
  }, [subView, onSwitchCompany]);

  // Main Menu Setup
  const mainMenuOptions = [
    // MASTERS
    {
      label: 'Create Customer Ledger',
      shortcut: 'C',
      action: () => setSubView('CREATE_CUSTOMER')
    },
    {
      label: 'Create Supplier Ledger',
      shortcut: 'S',
      action: () => setSubView('CREATE_SUPPLIER')
    },
    {
      label: 'Create Stock Item',
      shortcut: 'I',
      action: () => setSubView('CREATE_STOCK')
    },
    {
      label: 'Alter Masters (Edit / Delete)',
      shortcut: 'A',
      action: () => {
        setAlterType('CUSTOMER');
        setSubView('ALTER_MASTERS_LIST');
      }
    },
    // TRANSACTIONS
    {
      label: 'Voucher Entry (Sales / Purchase)',
      shortcut: 'V',
      action: () => {
        setVoucherType('SALES');
        setSubView('VOUCHER_ENTRY');
      }
    },
    // REPORTS
    {
      label: 'Trial Balance Report',
      shortcut: 'T',
      action: () => {
        setReportTab('TRIAL');
        setSubView('REPORTS');
      }
    },
    {
      label: 'Profit & Loss Statement',
      shortcut: 'P',
      action: () => {
        setReportTab('PL');
        setSubView('REPORTS');
      }
    },
    {
      label: 'Balance Sheet Account',
      shortcut: 'B',
      action: () => {
        setReportTab('BALANCE');
        setSubView('REPORTS');
      }
    },
    {
      label: 'Stock Summary Report',
      shortcut: 'R',
      action: () => {
        setReportTab('STOCK');
        setSubView('REPORTS');
      }
    },
    // SYSTEM
    {
      label: 'Change Active Company (F1)',
      shortcut: 'G',
      action: onSwitchCompany
    }
  ];

  const { selectedIndex } = useKeyboardMenu(mainMenuOptions, subView === 'MAIN');

  // Alter List Menu Setup
  const getAlterListOptions = () => {
    if (alterType === 'STOCK_ITEM') {
      return stockItems.map(item => ({
        label: `${item.name} (${item.sku})`,
        shortcut: item.name[0] || 'O',
        action: () => {
          setEditId(item.id);
          setSubView('CREATE_STOCK');
        }
      }));
    } else {
      const groupFilter = alterType === 'CUSTOMER' ? 'Sundry Debtors' : 'Sundry Creditors';
      return ledgers.filter(l => l.group === groupFilter).map(ledger => ({
        label: ledger.name,
        shortcut: ledger.name[0] || 'N',
        action: () => {
          setEditId(ledger.id);
          setSubView(alterType === 'CUSTOMER' ? 'CREATE_CUSTOMER' : 'CREATE_SUPPLIER');
        }
      }));
    }
  };

  const alterListOptions = getAlterListOptions();
  const { selectedIndex: alterListIndex } = useKeyboardMenu(
    alterListOptions,
    subView === 'ALTER_MASTERS_LIST',
    () => setSubView('MAIN')
  );

  const handleDeleteMaster = (id: string, type: 'LEDGER' | 'STOCK', e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this master?")) {
      if (type === 'STOCK') {
        deleteStockItem(id);
      } else {
        deleteLedger(id);
      }
    }
  };

  if (!activeCompany) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-900 text-slate-400">
        No active company selected. Switch back to company selection.
      </div>
    );
  }

  // Render Sub-Views
  if (subView === 'CREATE_CUSTOMER') {
    return <LedgerForm type="CUSTOMER" editId={editId} onClose={() => { setSubView('MAIN'); setEditId(undefined); }} />;
  }
  if (subView === 'CREATE_SUPPLIER') {
    return <LedgerForm type="SUPPLIER" editId={editId} onClose={() => { setSubView('MAIN'); setEditId(undefined); }} />;
  }
  if (subView === 'CREATE_STOCK') {
    return <LedgerForm type="STOCK_ITEM" editId={editId} onClose={() => { setSubView('MAIN'); setEditId(undefined); }} />;
  }
  if (subView === 'VOUCHER_ENTRY') {
    return <VoucherEntry initialType={voucherType} onClose={() => setSubView('MAIN')} />;
  }
  if (subView === 'REPORTS') {
    return <Reports initialTab={reportTab} onClose={() => setSubView('MAIN')} />;
  }

  // ALTER MASTERS LIST VIEW
  if (subView === 'ALTER_MASTERS_LIST') {
    return (
      <div className="flex-1 p-6">
        <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSubView('MAIN')}
              className="rounded bg-slate-800 p-1.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>
            <h2 className="text-lg font-bold text-slate-100">ALTER MASTERS DATABASE</h2>
          </div>
          <div className="flex bg-slate-950 p-1 border border-slate-800 rounded">
            <button 
              onClick={() => setAlterType('CUSTOMER')}
              className={`px-3 py-1 rounded text-xs font-semibold ${alterType === 'CUSTOMER' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Customers
            </button>
            <button 
              onClick={() => setAlterType('SUPPLIER')}
              className={`px-3 py-1 rounded text-xs font-semibold ${alterType === 'SUPPLIER' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Suppliers
            </button>
            <button 
              onClick={() => setAlterType('STOCK_ITEM')}
              className={`px-3 py-1 rounded text-xs font-semibold ${alterType === 'STOCK_ITEM' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Stock Items
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-xl border border-slate-800 bg-slate-900/60 rounded-lg p-6 shadow-xl">
          <div className="mb-4 text-xs text-slate-400">
            Use <kbd className="bg-slate-850 px-2 py-0.5 rounded text-emerald-400 border border-slate-800">↓/↑</kbd> to move, <kbd className="bg-slate-850 px-2 py-0.5 rounded text-emerald-400 border border-slate-800">Enter</kbd> to edit. Press <kbd className="bg-slate-850 px-2 py-0.5 rounded text-rose-400 border border-slate-800">Esc</kbd> to go back.
          </div>

          <div className="border border-slate-800 bg-slate-950/40 rounded overflow-hidden">
            {alterListOptions.map((opt, idx) => {
              const isSelected = idx === alterListIndex;
              const itemId = alterType === 'STOCK_ITEM' ? stockItems[idx]?.id : ledgers.filter(l => l.group === (alterType === 'CUSTOMER' ? 'Sundry Debtors' : 'Sundry Creditors'))[idx]?.id;
              
              return (
                <div
                  key={idx}
                  onClick={opt.action}
                  className={`flex items-center justify-between px-5 py-3.5 cursor-pointer border-b border-slate-900 last:border-b-0 transition ${
                    isSelected ? 'tally-selected text-white animate-pulse' : 'text-slate-300 hover:bg-slate-850/50'
                  }`}
                >
                  <span className="text-sm font-semibold">{opt.label}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={opt.action}
                      className="p-1 hover:text-emerald-400 text-slate-500 cursor-pointer"
                      title="Edit Master"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={(e) => handleDeleteMaster(itemId, alterType === 'STOCK_ITEM' ? 'STOCK' : 'LEDGER', e)}
                      className="p-1 hover:text-rose-500 text-slate-500 cursor-pointer"
                      title="Delete Master"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
            {alterListOptions.length === 0 && (
              <div className="text-center py-8 text-slate-500 text-xs">
                No masters found in this category.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }



  return (
    <div className="flex-1 flex flex-col">
      {/* Dashboard Top Info Panel */}
      <div className="bg-slate-950 border-b border-slate-850 px-6 py-3 text-xs flex justify-between items-center text-slate-400 font-semibold no-print">
        <div className="flex gap-6 items-center">
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <Building size={14} />
            <span className="tracking-wider">{activeCompany.name}</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono">
            <Calendar size={14} className="text-slate-500" />
            <span>F.Y. {activeCompany.financialYearStart.substring(0,4)} - {activeCompany.financialYearEnd.substring(2,4)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] bg-slate-900 border border-slate-800 px-3 py-1 rounded">
          <span>Active GSTIN:</span>
          <span className="text-slate-200 font-bold">{activeCompany.gstin}</span>
        </div>
      </div>

      {/* Main Grid Content (Classic Tally Two-Pane Layout) */}
      <div className="flex-1 grid grid-cols-12 bg-slate-905 no-print select-none">
        {/* Left Side: Selected Companies Panel (Tally style) */}
        <div className="col-span-5 border-r border-slate-850 p-8 space-y-6 bg-slate-950/15 font-mono text-xs">
          <div className="border border-slate-800 rounded p-4 bg-slate-950/30">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800/80 pb-1.5 mb-2.5">
              Current Period
            </div>
            <div className="text-slate-200 font-bold">
              {activeCompany.financialYearStart} to {activeCompany.financialYearEnd}
            </div>
          </div>

          <div className="border border-slate-800 rounded p-4 bg-slate-950/30">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800/80 pb-1.5 mb-2.5">
              List of Selected Companies
            </div>
            <div className="flex justify-between font-bold text-slate-400 border-b border-slate-850 pb-1 text-[10px]">
              <span>Name of Company</span>
              <span>Date of Last Entry</span>
            </div>
            <div className="flex justify-between py-2 text-slate-300 font-semibold text-[11px]">
              <span>{activeCompany.name}</span>
              <span className="text-slate-500 font-normal">
                {vouchers.length > 0 ? vouchers[vouchers.length - 1].date : 'No Vouchers'}
              </span>
            </div>
          </div>

          <div className="border border-slate-800 rounded p-4 bg-slate-950/30">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800/80 pb-1.5 mb-2">
              System Configuration
            </div>
            <div className="space-y-2 font-semibold text-slate-400">
              <div className="flex justify-between">
                <span>Active GSTIN:</span>
                <span className="text-slate-200 font-mono">{activeCompany.gstin}</span>
              </div>
              <div className="flex justify-between">
                <span>State (Tax Jurisdiction):</span>
                <span className="text-slate-200">{activeCompany.state}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Vouchers logged:</span>
                <span className="text-slate-200 font-mono">{vouchers.length} entries</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Gateway Menu List (Tally style center box) */}
        <div className="col-span-7 p-8 flex flex-col justify-start items-center bg-slate-900/10">
          <div className="w-full max-w-sm border border-emerald-800 bg-slate-950 shadow-lg">
            {/* Header */}
            <div className="bg-emerald-950 border-b border-emerald-800 py-2.5 text-center text-xs font-bold tracking-widest text-emerald-400 uppercase">
              Gateway of SmartERP
            </div>

            {/* Menu Options */}
            <div className="divide-y divide-slate-900/60 py-1.5">
              {mainMenuOptions.map((opt, idx) => {
                const isSelected = idx === selectedIndex;
                
                // Groupings display logic
                const isFirstOfGroup = 
                  idx === 0 || // MASTERS
                  idx === 4 || // TRANSACTIONS
                  idx === 5 || // REPORTS
                  idx === 9;   // SYSTEM

                let groupLabel = '';
                if (idx === 0) groupLabel = 'MASTERS';
                else if (idx === 4) groupLabel = 'TRANSACTIONS';
                else if (idx === 5) groupLabel = 'REPORTS';
                else if (idx === 9) groupLabel = 'SYSTEM';

                const renderOptionLabel = () => {
                  const shortcutChar = opt.shortcut;
                  const labelStr = opt.label;
                  const matchIdx = labelStr.toLowerCase().indexOf(shortcutChar.toLowerCase());
                  if (matchIdx !== -1) {
                    return (
                      <>
                        {labelStr.substring(0, matchIdx)}
                        <span className="shortcut-key font-bold underline">{labelStr.substring(matchIdx, matchIdx + 1)}</span>
                        {labelStr.substring(matchIdx + 1)}
                      </>
                    );
                  }
                  return labelStr;
                };

                return (
                  <React.Fragment key={idx}>
                    {isFirstOfGroup && (
                      <div className="bg-slate-900/40 px-4 py-1 text-[9px] font-bold text-slate-500 tracking-wider uppercase border-t border-slate-900 first:border-t-0">
                        {groupLabel}
                      </div>
                    )}
                    <div
                      onClick={opt.action}
                      className={`flex items-center justify-between px-6 py-2.5 cursor-pointer text-xs font-semibold border-l-2 transition-all ${
                        isSelected 
                          ? 'bg-emerald-600/10 border-emerald-500 text-slate-200 font-bold' 
                          : 'border-transparent text-slate-400 hover:bg-slate-900/10 hover:text-slate-350'
                      }`}
                    >
                      <span>{renderOptionLabel()}</span>
                      <ArrowRight size={12} className={`opacity-0 transition ${isSelected && 'opacity-100 text-emerald-400'}`} />
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          <div className="mt-8 text-center text-[10px] text-slate-500 leading-relaxed font-semibold">
            Use <kbd className="bg-slate-950 border border-slate-850 px-1.5 py-0.5 rounded text-slate-400">Arrow keys</kbd> to navigate, <kbd className="bg-slate-950 border border-slate-850 px-1.5 py-0.5 rounded text-slate-400">Enter</kbd> to open.
            <br />
            Or press the highlighted red <span className="shortcut-key">S</span>hortcut keys directly.
          </div>
        </div>
      </div>
    </div>
  );
};
