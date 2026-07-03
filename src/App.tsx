import { useState } from 'react';
import { ERPProvider, useERP } from './context/ERPContext';
import { CompanySelection } from './components/CompanySelection';
import { Gateway } from './components/Gateway';
import { Calculator } from './components/Calculator';
import { Award } from 'lucide-react';
import './App.css';

function MainApp() {
  const { activeCompany } = useERP();
  const [showCompanySelect, setShowCompanySelect] = useState(false);

  // If no company is selected, or if the user clicks Change Company, render CompanySelection
  if (!activeCompany || showCompanySelect) {
    return (
      <CompanySelection 
        onCompanySelected={() => setShowCompanySelect(false)} 
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100">
      {/* Tally-Style Classic Top Header Bar */}
      <header className="bg-emerald-950 border-b-2 border-emerald-800 text-white px-6 py-2.5 flex justify-between items-center text-xs font-bold shadow-md no-print select-none">
        <div className="flex items-center gap-3">
          <span className="bg-emerald-900 px-2 py-0.5 rounded text-emerald-300 border border-emerald-700 tracking-wider">
            SmartERP
          </span>
          <span className="text-slate-200">
            {activeCompany.name} ({activeCompany.state})
          </span>
        </div>
        <div className="flex items-center gap-4 text-slate-300">
          <span>Keyboard-First System</span>
          <div className="h-4 w-px bg-emerald-800"></div>
          <button 
            onClick={() => setShowCompanySelect(true)}
            className="hover:text-white bg-emerald-900 px-2.5 py-1 rounded border border-emerald-750 cursor-pointer font-bold transition duration-150 active:scale-95"
            title="Company Switchboard (F1)"
          >
            F1: Change Company
          </button>
        </div>
      </header>

      {/* Main Gateway & Sub-routing */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <Gateway onSwitchCompany={() => setShowCompanySelect(true)} />
      </main>

      {/* Tally-Style Bottom Calculator (Press F4) */}
      <Calculator />

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 px-6 py-2.5 text-center text-[10px] text-slate-500 font-semibold flex justify-between items-center no-print select-none">
        <span className="flex items-center gap-1">
          <Award size={10} className="text-emerald-500 animate-bounce" />
          <span>SmartERP - Billing, Inventory & Accounting System (Tally-Inspired MVP)</span>
        </span>
        <span>Teacher Submission Copy v1.0.0</span>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ERPProvider>
      <MainApp />
    </ERPProvider>
  );
}
