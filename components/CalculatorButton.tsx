import React from 'react';

interface CalculatorButtonProps {
  label: string;
  onClick: (val: string) => void;
  className?: string;
  isPrimary?: boolean; // For the equals button
  isOperator?: boolean;
}

const CalculatorButton: React.FC<CalculatorButtonProps> = ({ 
  label, 
  onClick, 
  className = '', 
  isPrimary = false,
  isOperator = false
}) => {
  
  const baseClasses = "flex items-center justify-center text-xl font-medium rounded-full transition-all duration-200 active:scale-95 select-none";
  
  let colorClasses = "bg-white hover:bg-gray-100 text-gray-900 shadow-sm border border-gray-200";
  
  if (isPrimary) {
    colorClasses = "bg-blue-600 hover:bg-blue-700 text-white shadow-md border-transparent";
  } else if (isOperator) {
    colorClasses = "bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-100";
  } else if (label === 'AC') {
      colorClasses = "bg-red-50 hover:bg-red-100 text-red-500 border-red-100";
  }

  return (
    <button
      onClick={() => onClick(label)}
      className={`${baseClasses} ${colorClasses} ${className}`}
    >
      {label}
    </button>
  );
};

export default CalculatorButton;
