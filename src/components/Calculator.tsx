import React, { useState, useEffect, useRef } from 'react';
import { Calculator as CalcIcon, X, CornerDownLeft } from 'lucide-react';

interface Calculation {
  expression: string;
  result: string;
}

export const Calculator: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [expression, setExpression] = useState('');
  const [history, setHistory] = useState<Calculation[]>([
    { expression: 'Welcome to SmartERP Calculator (F4)', result: 'Press ESC to close' }
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const historyEndRef = useRef<HTMLDivElement>(null);

  // Toggle calculator on F4
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F4') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Scroll to bottom of history
  useEffect(() => {
    historyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expression.trim()) return;

    let parsedExpr = expression.trim();
    
    try {
      // 1. Match percentage addition/subtraction: e.g. "1000 + 18%" or "1000 - 10%"
      parsedExpr = parsedExpr.replace(/(\d+(?:\.\d+)?)\s*([\+\-])\s*(\d+(?:\.\d+)?)%/g, (_, val, op, pct) => {
        const value = parseFloat(val);
        const percent = parseFloat(pct);
        const pctAmt = (value * percent) / 100;
        return op === '+' ? String(value + pctAmt) : String(value - pctAmt);
      });

      // 2. Match standard percentage multiplication: e.g. "500 * 18%" or "18%"
      parsedExpr = parsedExpr.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

      // 3. Sanitize characters
      const sanitized = parsedExpr.replace(/[^0-9\+\-\*\/\(\)\. ]/g, '');
      
      // 4. Safe evaluate
      // eslint-disable-next-line no-new-func
      const calcResult = new Function(`return ${sanitized}`)();
      
      const formattedResult = typeof calcResult === 'number' && !isNaN(calcResult)
        ? Number(calcResult.toFixed(2)).toString()
        : 'Error';

      setHistory(prev => [...prev, { expression: expression.trim(), result: formattedResult }]);
    } catch (err) {
      setHistory(prev => [...prev, { expression: expression.trim(), result: 'Error' }]);
    }

    setExpression('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="no-print fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-500 transition-transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer"
        title="Calculator (F4)"
      >
        <CalcIcon size={24} />
      </button>
    );
  }

  return (
    <div className="no-print fixed bottom-0 left-0 right-0 z-50 flex h-64 flex-col border-t border-slate-700 bg-slate-900 text-slate-100 shadow-2xl transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-2 text-xs font-semibold text-emerald-400">
        <div className="flex items-center gap-2">
          <CalcIcon size={14} className="text-emerald-500" />
          <span>CALCULATOR PANEL</span>
          <span className="text-[10px] text-slate-500 font-normal ml-2">Type math expressions (e.g. 500 * 18% or 1000 + 12%) and hit Enter</span>
        </div>
        <button 
          onClick={() => setIsOpen(false)}
          className="text-slate-400 hover:text-slate-100 focus:outline-none cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* History */}
      <div className="tally-scrollbar flex-1 overflow-y-auto bg-slate-950/40 p-3 font-mono text-sm leading-relaxed">
        {history.map((item, index) => (
          <div key={index} className="flex flex-col border-b border-slate-900/50 py-1">
            <div className="text-slate-500 text-xs">{'>'} {item.expression}</div>
            <div className="text-emerald-400 font-bold ml-4">= {item.result}</div>
          </div>
        ))}
        <div ref={historyEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleEvaluate} className="flex items-center border-t border-slate-800 bg-slate-950 px-3 py-2">
        <span className="font-mono text-emerald-500 mr-2 font-bold">{'>'}</span>
        <input
          ref={inputRef}
          type="text"
          value={expression}
          onChange={e => setExpression(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Calculate here..."
          className="flex-1 bg-transparent font-mono text-sm text-slate-100 placeholder-slate-600 focus:outline-none"
        />
        <button 
          type="submit"
          className="flex items-center gap-1 rounded bg-slate-800 px-3 py-1 text-xs font-semibold hover:bg-slate-700 transition cursor-pointer text-slate-300"
        >
          <span>Calculate</span>
          <CornerDownLeft size={10} />
        </button>
      </form>
    </div>
  );
};
