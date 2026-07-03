import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Company, Ledger, StockItem, Unit, Voucher, VoucherItem } from '../types/erp';

interface ERPContextType {
  companies: Company[];
  activeCompany: Company | null;
  ledgers: Ledger[];
  units: Unit[];
  stockItems: StockItem[];
  vouchers: Voucher[];
  createCompany: (company: Omit<Company, 'id'>) => Company;
  updateCompany: (id: string, company: Partial<Company>) => void;
  deleteCompany: (id: string) => void;
  selectCompany: (id: string) => void;
  addLedger: (ledger: Omit<Ledger, 'id' | 'companyId' | 'currentBalance'>) => void;
  updateLedger: (id: string, ledger: Partial<Ledger>) => void;
  deleteLedger: (id: string) => void;
  addUnit: (unit: Omit<Unit, 'id' | 'companyId'>) => void;
  addStockItem: (item: Omit<StockItem, 'id' | 'companyId' | 'quantityOnHand'>) => void;
  updateStockItem: (id: string, item: Partial<StockItem>) => void;
  deleteStockItem: (id: string) => void;
  addVoucher: (voucher: Omit<Voucher, 'id' | 'companyId' | 'voucherNo' | 'taxAmount' | 'cgstTotal' | 'sgstTotal' | 'igstTotal' | 'netAmount'>) => Voucher;
}

const ERPContext = createContext<ERPContextType | undefined>(undefined);

const DEFAULT_COMPANIES: Company[] = [
  {
    id: 'comp-1',
    name: 'Apex Technologies Pvt Ltd',
    address: '102, Tech Park, Sector 4, Mahape, Navi Mumbai',
    gstin: '27AAAAA1111A1Z1',
    financialYearStart: '2026-04-01',
    financialYearEnd: '2027-03-31',
    state: 'Maharashtra',
    phone: '9876543210',
    email: 'info@apextech.com'
  }
];

const DEFAULT_UNITS: Unit[] = [
  { id: 'unit-1', companyId: 'comp-1', symbol: 'PCS', formalName: 'Pieces' },
  { id: 'unit-2', companyId: 'comp-1', symbol: 'BOX', formalName: 'Boxes' },
  { id: 'unit-3', companyId: 'comp-1', symbol: 'KG', formalName: 'Kilograms' }
];

const DEFAULT_LEDGERS: Ledger[] = [
  { id: 'led-cash', companyId: 'comp-1', name: 'Cash-in-Hand', group: 'Cash-in-Hand', openingBalance: 50000, currentBalance: 50000 },
  { id: 'led-sbi', companyId: 'comp-1', name: 'State Bank of India', group: 'Bank Accounts', openingBalance: 250000, currentBalance: 250000 },
  {
    id: 'led-acme',
    companyId: 'comp-1',
    name: 'Acme Distributors',
    group: 'Sundry Creditors',
    openingBalance: 0,
    currentBalance: 0,
    address: '45, Industrial Estate, Pune',
    gstin: '27BBBBB2222B2Z2',
    phone: '9123456789',
    email: 'sales@acmedist.com',
    state: 'Maharashtra'
  },
  {
    id: 'led-globex',
    companyId: 'comp-1',
    name: 'Globex Retailers',
    group: 'Sundry Debtors',
    openingBalance: 0,
    currentBalance: 0,
    address: 'Commercial Block, MG Road, Bengaluru',
    gstin: '29CCCCC3333C3Z3',
    phone: '9234567890',
    email: 'purchasing@globex.in',
    state: 'Karnataka'
  },
  { id: 'led-rent', companyId: 'comp-1', name: 'Office Rent', group: 'Indirect Expenses', openingBalance: 0, currentBalance: 0 },
  { id: 'led-consulting', companyId: 'comp-1', name: 'Consulting Income', group: 'Indirect Incomes', openingBalance: 0, currentBalance: 0 }
];

const DEFAULT_ITEMS: StockItem[] = [
  { id: 'item-1', companyId: 'comp-1', name: 'LED Monitor 24"', sku: 'MN-240', unitId: 'PCS', purchaseRate: 8000, salesRate: 12000, openingQty: 10, quantityOnHand: 10, gstRate: 18 },
  { id: 'item-2', companyId: 'comp-1', name: 'Mechanical Keyboard', sku: 'KB-880', unitId: 'PCS', purchaseRate: 1800, salesRate: 3200, openingQty: 25, quantityOnHand: 25, gstRate: 18 },
  { id: 'item-3', companyId: 'comp-1', name: 'Wireless Mouse', sku: 'MS-001', unitId: 'PCS', purchaseRate: 450, salesRate: 850, openingQty: 50, quantityOnHand: 50, gstRate: 18 }
];

export const ERPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [companies, setCompanies] = useState<Company[]>(() => {
    const saved = localStorage.getItem('erp_companies');
    return saved ? JSON.parse(saved) : DEFAULT_COMPANIES;
  });

  const [activeCompanyId, setActiveCompanyId] = useState<string | null>(() => {
    return localStorage.getItem('erp_active_company_id') || (DEFAULT_COMPANIES[0]?.id || null);
  });

  const [ledgers, setLedgers] = useState<Ledger[]>(() => {
    const saved = localStorage.getItem('erp_ledgers');
    return saved ? JSON.parse(saved) : DEFAULT_LEDGERS;
  });

  const [units, setUnits] = useState<Unit[]>(() => {
    const saved = localStorage.getItem('erp_units');
    return saved ? JSON.parse(saved) : DEFAULT_UNITS;
  });

  const [stockItems, setStockItems] = useState<StockItem[]>(() => {
    const saved = localStorage.getItem('erp_stock_items');
    return saved ? JSON.parse(saved) : DEFAULT_ITEMS;
  });

  const [vouchers, setVouchers] = useState<Voucher[]>(() => {
    const saved = localStorage.getItem('erp_vouchers');
    return saved ? JSON.parse(saved) : [];
  });

  const activeCompany = companies.find(c => c.id === activeCompanyId) || null;

  useEffect(() => {
    localStorage.setItem('erp_companies', JSON.stringify(companies));
  }, [companies]);

  useEffect(() => {
    if (activeCompanyId) {
      localStorage.setItem('erp_active_company_id', activeCompanyId);
    } else {
      localStorage.removeItem('erp_active_company_id');
    }
  }, [activeCompanyId]);

  useEffect(() => {
    localStorage.setItem('erp_ledgers', JSON.stringify(ledgers));
  }, [ledgers]);

  useEffect(() => {
    localStorage.setItem('erp_units', JSON.stringify(units));
  }, [units]);

  useEffect(() => {
    localStorage.setItem('erp_stock_items', JSON.stringify(stockItems));
  }, [stockItems]);

  useEffect(() => {
    localStorage.setItem('erp_vouchers', JSON.stringify(vouchers));
  }, [vouchers]);

  const createCompany = (companyData: Omit<Company, 'id'>) => {
    const newCompany: Company = {
      ...companyData,
      id: `comp-${Date.now()}`
    };
    setCompanies(prev => [...prev.slice(-4), newCompany]); // Keep at most 5 companies

    // Seed default structures for new company
    const newUnit1: Unit = { id: `unit-${Date.now()}-1`, companyId: newCompany.id, symbol: 'PCS', formalName: 'Pieces' };
    setUnits(prev => [...prev, newUnit1]);

    const defaultLedgersSeed: Ledger[] = [
      { id: `led-${Date.now()}-cash`, companyId: newCompany.id, name: 'Cash-in-Hand', group: 'Cash-in-Hand', openingBalance: 10000, currentBalance: 10000 },
      { id: `led-${Date.now()}-bank`, companyId: newCompany.id, name: 'Bank Account', group: 'Bank Accounts', openingBalance: 100000, currentBalance: 100000 }
    ];
    setLedgers(prev => [...prev, ...defaultLedgersSeed]);

    return newCompany;
  };

  const updateCompany = (id: string, updated: Partial<Company>) => {
    setCompanies(prev => prev.map(c => c.id === id ? { ...c, ...updated } : c));
  };

  const deleteCompany = (id: string) => {
    setCompanies(prev => prev.filter(c => c.id !== id));
    setLedgers(prev => prev.filter(l => l.companyId !== id));
    setStockItems(prev => prev.filter(i => i.companyId !== id));
    setUnits(prev => prev.filter(u => u.companyId !== id));
    setVouchers(prev => prev.filter(v => v.companyId !== id));
    if (activeCompanyId === id) {
      setActiveCompanyId(null);
    }
  };

  const selectCompany = (id: string) => {
    setActiveCompanyId(id);
  };

  // Filter lists based on the active company
  const currentLedgers = ledgers.filter(l => l.companyId === activeCompanyId);
  const currentStockItems = stockItems.filter(i => i.companyId === activeCompanyId);
  const currentUnits = units.filter(u => u.companyId === activeCompanyId);
  const currentVouchers = vouchers.filter(v => v.companyId === activeCompanyId);

  const addLedger = (ledgerData: Omit<Ledger, 'id' | 'companyId' | 'currentBalance'>) => {
    if (!activeCompanyId) return;
    const newLedger: Ledger = {
      ...ledgerData,
      id: `led-${Date.now()}`,
      companyId: activeCompanyId,
      currentBalance: ledgerData.openingBalance
    };
    setLedgers(prev => [...prev, newLedger]);
  };

  const updateLedger = (id: string, updated: Partial<Ledger>) => {
    setLedgers(prev => prev.map(l => {
      if (l.id === id) {
        const nextLedger = { ...l, ...updated };
        // Recalculate balance if opening balance changes
        if (updated.openingBalance !== undefined) {
          const balanceDiff = updated.openingBalance - l.openingBalance;
          nextLedger.currentBalance = l.currentBalance + balanceDiff;
        }
        return nextLedger;
      }
      return l;
    }));
  };

  const deleteLedger = (id: string) => {
    setLedgers(prev => prev.filter(l => l.id !== id));
  };

  const addUnit = (unitData: Omit<Unit, 'id' | 'companyId'>) => {
    if (!activeCompanyId) return;
    const newUnit: Unit = {
      ...unitData,
      id: `unit-${Date.now()}`,
      companyId: activeCompanyId
    };
    setUnits(prev => [...prev, newUnit]);
  };

  const addStockItem = (itemData: Omit<StockItem, 'id' | 'companyId' | 'quantityOnHand'>) => {
    if (!activeCompanyId) return;
    const newItem: StockItem = {
      ...itemData,
      id: `item-${Date.now()}`,
      companyId: activeCompanyId,
      quantityOnHand: itemData.openingQty
    };
    setStockItems(prev => [...prev, newItem]);
  };

  const updateStockItem = (id: string, updated: Partial<StockItem>) => {
    setStockItems(prev => prev.map(i => {
      if (i.id === id) {
        const nextItem = { ...i, ...updated };
        if (updated.openingQty !== undefined) {
          const qtyDiff = updated.openingQty - i.openingQty;
          nextItem.quantityOnHand = i.quantityOnHand + qtyDiff;
        }
        return nextItem;
      }
      return i;
    }));
  };

  const deleteStockItem = (id: string) => {
    setStockItems(prev => prev.filter(i => i.id !== id));
  };

  const addVoucher = (voucherData: Omit<Voucher, 'id' | 'companyId' | 'voucherNo' | 'taxAmount' | 'cgstTotal' | 'sgstTotal' | 'igstTotal' | 'netAmount'>) => {
    if (!activeCompanyId) throw new Error("No active company");

    const companyVouchers = currentVouchers.filter(v => v.type === voucherData.type);
    const voucherNo = `${voucherData.type.substring(0, 3)}-${String(companyVouchers.length + 1).padStart(4, '0')}`;

    // GST logic
    let totalTax = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;
    let subtotal = 0;

    let itemsProcessed: VoucherItem[] = [];

    // Check GST type: Local vs Inter-state
    const partyLedger = ledgers.find(l => l.id === voucherData.partyLedgerId);
    const isInterState = activeCompany && partyLedger?.state && 
      activeCompany.state.trim().toLowerCase() !== partyLedger.state.trim().toLowerCase();

    if (voucherData.items && voucherData.items.length > 0) {
      itemsProcessed = voucherData.items.map(item => {
        const amt = item.quantity * item.rate;
        subtotal += amt;
        
        let cgst = 0, sgst = 0, igst = 0;
        const taxRate = item.gstRate;

        if (isInterState) {
          igst = (amt * taxRate) / 100;
        } else {
          cgst = (amt * (taxRate / 2)) / 100;
          sgst = (amt * (taxRate / 2)) / 100;
        }

        totalCgst += cgst;
        totalSgst += sgst;
        totalIgst += igst;
        totalTax += (cgst + sgst + igst);

        return {
          ...item,
          amount: amt,
          cgst,
          sgst,
          igst,
          total: amt + cgst + sgst + igst
        };
      });
    } else {
      subtotal = voucherData.amount;
    }

    const netAmount = subtotal + totalTax;

    const newVoucher: Voucher = {
      ...voucherData,
      id: `vch-${Date.now()}`,
      companyId: activeCompanyId,
      voucherNo,
      items: itemsProcessed.length > 0 ? itemsProcessed : undefined,
      amount: subtotal,
      taxAmount: totalTax,
      cgstTotal: totalCgst,
      sgstTotal: totalSgst,
      igstTotal: totalIgst,
      netAmount
    };

    // Update stock levels
    if (voucherData.type === 'SALES' && itemsProcessed.length > 0) {
      setStockItems(prev => prev.map(stockItem => {
        const itemInVoucher = itemsProcessed.find(vi => vi.itemId === stockItem.id);
        if (itemInVoucher) {
          return {
            ...stockItem,
            quantityOnHand: stockItem.quantityOnHand - itemInVoucher.quantity
          };
        }
        return stockItem;
      }));
    } else if (voucherData.type === 'PURCHASE' && itemsProcessed.length > 0) {
      setStockItems(prev => prev.map(stockItem => {
        const itemInVoucher = itemsProcessed.find(vi => vi.itemId === stockItem.id);
        if (itemInVoucher) {
          return {
            ...stockItem,
            quantityOnHand: stockItem.quantityOnHand + itemInVoucher.quantity
          };
        }
        return stockItem;
      }));
    }

    // Update Party Ledger balance
    // Debit vs Credit logic:
    // Sales: Debits customer (Customer owes us more -> currentBalance increases).
    // Purchase: Credits supplier (We owe supplier more -> currentBalance increases).
    // Payment: Debits supplier (We owe supplier less -> currentBalance decreases) & Credits cash/bank (less cash/bank).
    // Receipt: Credits customer (Customer owes us less -> currentBalance decreases) & Debits cash/bank (more cash/bank).
    
    setLedgers(prev => prev.map(l => {
      // 1. Party Ledger Update
      if (l.id === voucherData.partyLedgerId) {
        if (voucherData.type === 'SALES') {
          // Customers owe us more
          return { ...l, currentBalance: l.currentBalance + netAmount };
        }
        if (voucherData.type === 'PURCHASE') {
          // We owe suppliers more
          return { ...l, currentBalance: l.currentBalance + netAmount };
        }
        if (voucherData.type === 'PAYMENT') {
          if (l.group === 'Sundry Creditors') {
            // Paid a supplier -> decreases what we owe them
            return { ...l, currentBalance: l.currentBalance - netAmount };
          }
        }
        if (voucherData.type === 'RECEIPT') {
          if (l.group === 'Sundry Debtors') {
            // Customer paid us -> decreases what they owe us
            return { ...l, currentBalance: l.currentBalance - netAmount };
          }
        }
      }

      // 2. Cash/Bank Ledger Update (Secondary Ledger)
      if (voucherData.secondaryLedgerId && l.id === voucherData.secondaryLedgerId) {
        if (voucherData.type === 'PAYMENT') {
          // Paid cash/bank -> balance decreases
          return { ...l, currentBalance: l.currentBalance - netAmount };
        }
        if (voucherData.type === 'RECEIPT') {
          // Received cash/bank -> balance increases
          return { ...l, currentBalance: l.currentBalance + netAmount };
        }
        if (voucherData.type === 'CONTRA') {
          // For Contra: Debits target, Credits source.
          // Let's assume partyLedgerId is Cash (credited - decreases) and secondaryLedgerId is Bank (debited - increases)
          // We will handle specific Contra directions inside vouchers.
          // For simplicity:
          // Party ledger = Cr (decreases balance), Secondary ledger = Dr (increases balance)
          return { ...l, currentBalance: l.currentBalance + netAmount };
        }
      }
      
      // Secondary logic for Contra party ledger
      if (voucherData.type === 'CONTRA' && l.id === voucherData.partyLedgerId) {
        return { ...l, currentBalance: l.currentBalance - netAmount };
      }

      return l;
    }));

    setVouchers(prev => [...prev, newVoucher]);
    return newVoucher;
  };

  return (
    <ERPContext.Provider value={{
      companies,
      activeCompany,
      ledgers: currentLedgers,
      units: currentUnits,
      stockItems: currentStockItems,
      vouchers: currentVouchers,
      createCompany,
      updateCompany,
      deleteCompany,
      selectCompany,
      addLedger,
      updateLedger,
      deleteLedger,
      addUnit,
      addStockItem,
      updateStockItem,
      deleteStockItem,
      addVoucher
    }}>
      {children}
    </ERPContext.Provider>
  );
};

export const useERP = () => {
  const context = useContext(ERPContext);
  if (!context) {
    throw new Error('useERP must be used within an ERPProvider');
  }
  return context;
};
