export enum Operator {
  Add = '+',
  Subtract = '-',
  Multiply = '×',
  Divide = '÷',
  Equals = '=',
  Percent = '%',
  Clear = 'AC',
  Backspace = '⌫'
}

export type CalculatorKey = string | Operator;

export interface MagicState {
  isActive: boolean;
  step: number; // 0: Idle, 1: Num1, 2: Num2, 3: Num3, 4: ForcedInput
  runningSum: number;
  forcedValueString: string; // The calculated value required to reach the target
  currentInputIndex: number; // Tracking how many digits of the forced value have been revealed
}

export interface AppSettings {
  magicEnabled: boolean;
  targetDate: string; // Format YYYY-MM-DD
}
