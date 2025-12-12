import React, { useRef, useState } from 'react';
import { KEYS, OPERATORS } from '../constants';
import { Operator } from '../types';
import CalculatorButton from './CalculatorButton';
import { useCalculator } from '../hooks/useCalculator';
import { Zap, Settings } from 'lucide-react';
import SettingsModal from './SettingsModal';

const Calculator: React.FC = () => {
  const { 
    expression, 
    history, 
    handleInput, 
    toggleMagicMode, 
    isMagicActive,
    settings,
    updateSettings
  } = useCalculator();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const longPressTimer = useRef<number | null>(null);

  const handleMouseDown = (key: string) => {
    if (key === Operator.Clear) {
      longPressTimer.current = setTimeout(() => {
        toggleMagicMode();
      }, 2000); // 2 seconds hold to toggle magic
    }
  };

  const handleMouseUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200 flex flex-col h-[700px]">
        
        {/* Header / Status Bar Simulation */}
        <div className="bg-white p-4 flex justify-between items-center text-xs text-gray-400 select-none relative">
            <span className="font-medium">Google Calculator Style</span>
            
            <div className="flex items-center space-x-2">
                {isMagicActive && (
                    <Zap size={14} className="text-yellow-400 fill-yellow-400 animate-pulse" />
                )}
                <button 
                  onClick={() => setIsSettingsOpen(true)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors text-gray-300 hover:text-gray-500"
                >
                  <Settings size={14} />
                </button>
            </div>
        </div>

        {/* Display Area */}
        <div className="flex-1 flex flex-col justify-end items-end p-6 space-y-2 bg-white">
          <div className="text-gray-500 text-sm h-6 font-medium tracking-wide">
             {history}
          </div>
          <div className="text-gray-800 text-5xl font-light tracking-tight break-all text-right w-full h-20 flex items-center justify-end overflow-hidden">
            {expression || '0'}
          </div>
        </div>

        {/* Separator */}
        <div className="h-px bg-gray-100 w-full mb-2"></div>

        {/* Keypad */}
        <div className="p-4 pb-8 bg-white grid grid-cols-4 gap-3 h-3/5">
          {KEYS.map((row, rowIndex) => (
            <React.Fragment key={rowIndex}>
              {row.map((btn) => {
                const isOp = OPERATORS.includes(btn as any);
                const isEq = btn === Operator.Equals;
                const isClear = btn === Operator.Clear;
                
                return (
                  <div 
                    key={btn} 
                    className="relative w-full h-full"
                    onMouseDown={() => isClear && handleMouseDown(String(btn))}
                    onMouseUp={() => isClear && handleMouseUp()}
                    onTouchStart={() => isClear && handleMouseDown(String(btn))}
                    onTouchEnd={() => isClear && handleMouseUp()}
                  >
                    <CalculatorButton
                      label={String(btn)}
                      onClick={handleInput}
                      isOperator={isOp}
                      isPrimary={isEq}
                      className="w-full h-full text-2xl"
                    />
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="mt-8 text-gray-400 text-xs text-center max-w-xs space-y-1">
         <p>Standard Mode: Works normally.</p>
         {settings.magicEnabled && (
           <p className="text-blue-400">Magic Enabled: Hold 'AC' to toggle.</p>
         )}
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={updateSettings}
      />
    </div>
  );
};

export default Calculator;
