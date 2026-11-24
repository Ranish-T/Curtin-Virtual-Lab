import React from 'react';
import { ComponentSpecification } from '../../types';
import { Cpu, Zap, Radio, Layers, Activity } from 'lucide-react';

interface ComponentCardProps {
  component: ComponentSpecification;
}

export const ComponentCard: React.FC<ComponentCardProps> = ({ component }) => {
  const getCategoryIcon = () => {
    switch (component.category) {
      case 'microcontroller':
        return <Cpu className="w-4 h-4 text-emerald-400" />;
      case 'sensor':
        return <Radio className="w-4 h-4 text-sky-400" />;
      case 'actuator':
        return <Activity className="w-4 h-4 text-amber-400" />;
      case 'prototyping':
        return <Layers className="w-4 h-4 text-purple-400" />;
      default:
        return <Zap className="w-4 h-4 text-rose-400" />;
    }
  };

  const getPinTypeBadge = (type: string) => {
    switch (type) {
      case 'power':
        return 'bg-rose-950/80 text-rose-300 border-rose-800/60';
      case 'ground':
        return 'bg-slate-900 text-slate-300 border-slate-700';
      case 'pwm':
        return 'bg-amber-950/80 text-amber-300 border-amber-800/60';
      case 'digital':
        return 'bg-sky-950/80 text-sky-300 border-sky-800/60';
      default:
        return 'bg-purple-950/80 text-purple-300 border-purple-800/60';
    }
  };

  return (
    <div className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-4 shadow-sm hover:border-slate-600 transition flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-700">
              {getCategoryIcon()}
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-100">{component.name}</h4>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                {component.category}
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 mb-3 leading-relaxed">{component.description}</p>

        {/* Electrical Specs */}
        <div className="grid grid-cols-2 gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-700/50 text-[11px] font-mono mb-3">
          <div>
            <span className="text-slate-500 block text-[9px] uppercase">Voltage</span>
            <span className="text-amber-400 font-semibold">{component.operatingVoltage}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[9px] uppercase">Current</span>
            <span className="text-slate-300 font-semibold">{component.currentDraw}</span>
          </div>
        </div>
      </div>

      {/* Pin Definitions */}
      {component.pins.length > 0 && (
        <div className="pt-2 border-t border-slate-700/60">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
            Pin Assignment:
          </span>
          <div className="space-y-1">
            {component.pins.map((pin) => (
              <div key={pin.id} className="flex items-center justify-between text-[11px] py-0.5">
                <span className="font-mono text-slate-200 font-bold">{pin.name}</span>
                <span
                  className={`text-[9px] px-1.5 py-0.2 rounded border font-mono ${getPinTypeBadge(
                    pin.type
                  )}`}
                >
                  {pin.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
