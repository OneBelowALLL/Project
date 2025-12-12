import { Operator } from './types';

export const KEYS = [
  [Operator.Clear, '(', ')', Operator.Divide],
  ['7', '8', '9', Operator.Multiply],
  ['4', '5', '6', Operator.Subtract],
  ['1', '2', '3', Operator.Add],
  ['0', '.', Operator.Backspace, Operator.Equals],
];

export const OPERATORS = [
  Operator.Add,
  Operator.Subtract,
  Operator.Multiply,
  Operator.Divide,
  Operator.Percent,
];

export const NUMBERS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.'];
