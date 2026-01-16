
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Settings, RefreshCw, Layers, Calculator as CalcIcon, DollarSign, Ruler } from 'lucide-react';
import { PrintSettings, PrintDimensions, CalculationResult } from './types';
import { DEFAULTS, STORAGE_KEYS } from './constants';

const App: React.FC = () => {
  // State for dimensions
  const [dimensions, setDimensions] = useState<PrintDimensions>({
    ancho: '',
    alto: '',
  });

  // State for settings (persisted)
  const [settings, setSettings] = useState<PrintSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return { costoBase: DEFAULTS.COSTO_BASE, costoMinimo: DEFAULTS.COSTO_MINIMO };
      }
    }
    return { costoBase: DEFAULTS.COSTO_BASE, costoMinimo: DEFAULTS.COSTO_MINIMO };
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Persist settings changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Calculation Logic
  const results = useMemo<CalculationResult>(() => {
    const w = parseFloat(dimensions.ancho) || 0;
    const h = parseFloat(dimensions.alto) || 0;
    
    const areaM2 = (w / 100) * (h / 100);
    const costoSugerido = areaM2 * settings.costoBase;
    
    const esMinimoAplicado = areaM2 > 0 && costoSugerido < settings.costoMinimo;
    const costoFinal = esMinimoAplicado ? settings.costoMinimo : costoSugerido;

    return {
      areaM2,
      costoSugerido,
      costoFinal,
      esMinimoAplicado,
    };
  }, [dimensions, settings]);

  const handleClear = useCallback(() => {
    setDimensions({ ancho: '', alto: '' });
  }, []);

  const updateSettings = (key: keyof PrintSettings, value: string) => {
    const numValue = parseFloat(value) || 0;
    setSettings(prev => ({ ...prev, [key]: numValue }));
  };

  return (
    <div className="flex flex-col min-h-screen pb-10">
      {/* Header */}
      <header className="p-6 pt-10 flex justify-between items-center border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
        <div>
          <h1 className="text-xl font-neon font-bold text-cyan-400 glow-cyan tracking-wider">
            CONTROL DE IMPRESIÓN
          </h1>
          <p className="text-xs text-slate-400 font-medium">Calculadora Pro</p>
        </div>
        <button 
          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
          className={`p-2 rounded-full transition-all duration-300 ${isSettingsOpen ? 'bg-purple-500 text-white' : 'bg-slate-800 text-slate-400'}`}
        >
          <Settings size={22} />
        </button>
      </header>

      <main className="flex-1 p-5 max-w-lg mx-auto w-full space-y-6">
        
        {/* Settings Panel (Collapsible) */}
        {isSettingsOpen && (
          <div className="bg-slate-900/80 border border-purple-500/30 p-4 rounded-2xl box-glow-purple space-y-4 animate-in fade-in slide-in-from-top duration-300">
            <h2 className="text-purple-400 font-bold flex items-center gap-2 text-sm uppercase tracking-widest">
              <Settings size={16} /> Configuración de Precios
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 uppercase font-bold">Costo Base / m²</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                  <input 
                    type="number"
                    value={settings.costoBase}
                    onChange={(e) => updateSettings('costoBase', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2 pl-7 pr-3 focus:outline-none focus:border-purple-500 text-purple-300 font-mono transition-all"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400 uppercase font-bold">Cobro Mínimo</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                  <input 
                    type="number"
                    value={settings.costoMinimo}
                    onChange={(e) => updateSettings('costoMinimo', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2 pl-7 pr-3 focus:outline-none focus:border-purple-500 text-purple-300 font-mono transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dimension Inputs */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-cyan-400 uppercase tracking-widest text-xs font-bold mb-2">
            <Ruler size={16} /> Dimensiones del Trabajo
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 group">
              <label className="text-xs text-slate-500 uppercase font-bold px-1 group-focus-within:text-cyan-400 transition-colors">Ancho (cm)</label>
              <input 
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                value={dimensions.ancho}
                onChange={(e) => setDimensions(prev => ({ ...prev, ancho: e.target.value }))}
                className="w-full bg-slate-900 border-2 border-slate-800 rounded-xl py-4 px-4 text-xl font-mono focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition-all text-cyan-50 shadow-inner"
              />
            </div>
            <div className="space-y-2 group">
              <label className="text-xs text-slate-500 uppercase font-bold px-1 group-focus-within:text-cyan-400 transition-colors">Alto (cm)</label>
              <input 
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                value={dimensions.alto}
                onChange={(e) => setDimensions(prev => ({ ...prev, alto: e.target.value }))}
                className="w-full bg-slate-900 border-2 border-slate-800 rounded-xl py-4 px-4 text-xl font-mono focus:outline-none focus:border-cyan-500 focus:bg-slate-950 transition-all text-cyan-50 shadow-inner"
              />
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="grid grid-cols-1 gap-4 pt-4">
          {/* Area Card */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex items-center justify-between group hover:border-cyan-500/50 transition-all">
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-1 group-hover:text-cyan-400 transition-colors">Área Total</span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-neon font-bold text-slate-100">{results.areaM2.toFixed(4)}</span>
                <span className="text-sm text-cyan-500 font-bold">m²</span>
              </div>
            </div>
            <div className="p-3 bg-slate-800 rounded-xl text-cyan-400 shadow-lg">
              <Layers size={24} />
            </div>
          </div>

          {/* Cost Card */}
          <div className={`bg-slate-900 border-2 rounded-2xl p-6 flex flex-col items-center relative overflow-hidden transition-all duration-500 ${results.costoFinal > 0 ? 'border-purple-500 box-glow-purple scale-100' : 'border-slate-800 opacity-60 scale-95'}`}>
            <div className="absolute top-0 right-0 p-3 text-purple-500/20">
                <CalcIcon size={64} />
            </div>
            
            <span className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2 z-10">Costo Final Sugerido</span>
            <div className="flex items-center gap-2 z-10">
              <span className="text-5xl font-neon font-bold text-purple-400 glow-purple">
                ${results.costoFinal.toFixed(2)}
              </span>
            </div>
            
            {results.esMinimoAplicado && (
              <div className="mt-4 bg-purple-500/10 border border-purple-500/30 px-3 py-1 rounded-full flex items-center gap-2 animate-pulse z-10">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                <span className="text-[10px] text-purple-400 font-bold uppercase tracking-tighter">(Aplicado cobro mínimo)</span>
              </div>
            )}
          </div>
        </section>

        {/* Actions */}
        <div className="flex gap-4 pt-4">
          <button 
            onClick={handleClear}
            disabled={!dimensions.ancho && !dimensions.alto}
            className="flex-1 bg-slate-900 border border-slate-700 text-slate-300 font-bold py-4 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <RefreshCw size={18} /> Limpiar Datos
          </button>
        </div>

      </main>

      {/* Persistent Info Footer */}
      <footer className="px-6 py-4 mt-auto border-t border-slate-900 bg-slate-950/80 text-center">
        <div className="flex justify-center gap-4 text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">
          <div className="flex items-center gap-1">
            <span className="text-purple-600">Base:</span> ${settings.costoBase}/m²
          </div>
          <div className="flex items-center gap-1">
            <span className="text-purple-600">Mín:</span> ${settings.costoMinimo}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
