import { useState, useCallback } from 'react';
import { Operator, MagicState, AppSettings } from '../types';
import { OPERATORS, NUMBERS } from '../constants';

// Helper to evaluate mathematical expression safely
const evaluate = (expr: string): string => {
  try {
    // Replace visual operators with JS operators
    const sanitized = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/');
    
    // eslint-disable-next-line no-new-func
    const result = new Function(`return ${sanitized}`)();
    
    if (!isFinite(result) || isNaN(result)) return 'Error';
    return String(result);
  } catch (e) {
    return 'Error';
  }
};

const DEFAULT_SETTINGS: AppSettings = {
  magicEnabled: false,
  targetDate: new Date().toISOString().split('T')[0] // Default to today
};

export const useCalculator = () => {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [history, setHistory] = useState<string>('');
  
  // Settings State
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('magic-calc-settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  });

  const updateSettings = useCallback((newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('magic-calc-settings', JSON.stringify(newSettings));
    
    // If magic is disabled via settings, ensure active magic state is cleared
    if (!newSettings.magicEnabled) {
        setMagicState(prev => ({ ...prev, isActive: false, step: 0 }));
    }
  }, []);

  // Magic State
  const [magicState, setMagicState] = useState<MagicState>({
    isActive: false,
    step: 0,
    runningSum: 0,
    forcedValueString: '',
    currentInputIndex: 0,
  });

  const getTargetNumber = useCallback(() => {
    if (!settings.targetDate) return 0;
    const [y, m, d] = settings.targetDate.split('-');
    // Format DDMMYYYY
    return parseInt(`${d}${m}${y}`, 10);
  }, [settings.targetDate]);

  const toggleMagicMode = useCallback(() => {
    if (!settings.magicEnabled) return; // Do nothing if magic is not enabled in settings

    setMagicState(prev => {
        const newState = !prev.isActive;
        console.log(`Magic Mode: ${newState ? 'ON' : 'OFF'}`);
        return {
            isActive: newState,
            step: 0,
            runningSum: 0,
            forcedValueString: '',
            currentInputIndex: 0,
        };
    });
  }, [settings.magicEnabled]);

  const handleInput = useCallback((key: string) => {
    
    // --- CLEAR ---
    if (key === Operator.Clear) {
      setExpression('');
      setResult('');
      setHistory('');
      
      // If magic mode is active, reset the steps but keep it active
      if (magicState.isActive) {
        setMagicState(prev => ({
          ...prev,
          step: 0,
          runningSum: 0,
          forcedValueString: '',
          currentInputIndex: 0
        }));
      }
      return;
    }

    // --- BACKSPACE ---
    if (key === Operator.Backspace) {
      if (magicState.isActive && magicState.step === 4) {
        // Handle backspace in forced mode (hide revealed digits)
         setExpression(prev => prev.slice(0, -1));
         setMagicState(prev => ({
           ...prev,
           currentInputIndex: Math.max(0, prev.currentInputIndex - 1)
         }));
      } else {
        setExpression(prev => prev.slice(0, -1));
      }
      return;
    }

    // --- MAGIC MODE LOGIC ---
    if (magicState.isActive) {
      // Steps 1, 2, 3: Accumulating numbers
      if (magicState.step < 3) {
        if (key === Operator.Add) {
            // User pressed Plus. Capture the number entered so far.
            const parts = expression.split(/(\+|-|×|÷)/);
            const currentNumStr = parts[parts.length - 1];
            const currentVal = parseFloat(currentNumStr);

            if (!isNaN(currentVal)) {
                const newSum = magicState.runningSum + currentVal;
                const nextStep = magicState.step + 1;
                
                setMagicState(prev => ({
                    ...prev,
                    runningSum: newSum,
                    step: nextStep
                }));

                // Prepare for step 4 if we just finished step 3 (3rd number entered + pressed)
                if (nextStep === 3) {
                     const targetDateNum = getTargetNumber();
                     // Calculate what the 4th number MUST be
                     // Target = Sum(3) + Num4 => Num4 = Target - Sum(3)
                     let needed = targetDateNum - newSum;
                     if (needed < 0) {
                        // Fallback if sum is already larger than date
                        needed = Math.abs(needed); 
                     }
                     
                     setMagicState(prev => ({
                        ...prev,
                        runningSum: newSum, // Update sum
                        step: 3, // We are technically waiting for the 4th number input now
                        forcedValueString: needed.toString(),
                        currentInputIndex: 0
                     }));
                }
            }
        }
      } 
      
      // Step 3 Transitioning to 4: The user has pressed '+' 3 times. 
      // Now they are typing the 4th number. 
      if (magicState.step === 3 && NUMBERS.includes(key)) {
         // This is the "Blind" entry phase.
         const charToReveal = magicState.forcedValueString[magicState.currentInputIndex];
         
         if (charToReveal) {
             setExpression(prev => prev + charToReveal);
             setMagicState(prev => ({
                 ...prev,
                 currentInputIndex: prev.currentInputIndex + 1
             }));
         } else {
             setExpression(prev => prev + key); 
         }
         return; // Skip default behavior
      }
    }

    // --- EQUALS ---
    if (key === Operator.Equals) {
      if (!expression) return;
      
      // Magic Finish
      if (magicState.isActive && magicState.step === 3) {
          // Just force the result to be the Date
          const target = getTargetNumber();
          setHistory(expression + ' =');
          setResult(String(target));
          setExpression(String(target));
          
          // Reset magic state effectively
          setMagicState(prev => ({
              ...prev,
              step: 0,
              runningSum: 0,
              currentInputIndex: 0
          }));
          return;
      }

      // Normal Calc
      const res = evaluate(expression);
      setHistory(expression + ' =');
      setResult(res);
      setExpression(res); // Allow chaining
      return;
    }

    // --- DEFAULT BEHAVIOR (Standard Calc) ---
    // Prevent multiple operators
    const lastChar = expression.slice(-1);
    const isOperator = (char: string) => OPERATORS.includes(char as Operator);
    const isKeyOperator = isOperator(key);

    if (isKeyOperator && isOperator(lastChar)) {
      // Replace operator
      setExpression(prev => prev.slice(0, -1) + key);
      return;
    }
    
    // Basic append
    setExpression(prev => prev + key);

  }, [expression, magicState, getTargetNumber]);

  return {
    expression,
    result,
    history,
    handleInput,
    toggleMagicMode,
    isMagicActive: magicState.isActive,
    settings,
    updateSettings
  };
};
