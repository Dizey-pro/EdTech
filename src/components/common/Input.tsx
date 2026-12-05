import React from 'react';

interface BaseFieldProps {
  label?: string;
  hint?: string;
  error?: string;
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement>, BaseFieldProps {}

export const Input: React.FC<InputProps> = ({ label, hint, error, className = '', id, ...props }) => {
  const inputId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-[#262626]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:border-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111] transition-colors min-h-[40px] ${
          error ? 'border-[#DC2626]' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#DC2626]">{error}</p>}
      {!error && hint && <p className="text-xs text-[#737373]">{hint}</p>}
    </div>
  );
};

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, BaseFieldProps {}

export const Textarea: React.FC<TextareaProps> = ({ label, hint, error, className = '', id, ...props }) => {
  const areaId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={areaId} className="text-xs font-medium text-[#262626]">
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        className={`w-full rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:border-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111] transition-colors ${
          error ? 'border-[#DC2626]' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#DC2626]">{error}</p>}
      {!error && hint && <p className="text-xs text-[#737373]">{hint}</p>}
    </div>
  );
};

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement>, BaseFieldProps {
  options: Array<{ label: string; value: string }>;
}

export const Select: React.FC<SelectProps> = ({ label, hint, error, options, className = '', id, ...props }) => {
  const selId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selId} className="text-xs font-medium text-[#262626]">
          {label}
        </label>
      )}
      <select
        id={selId}
        className={`w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none focus:ring-1 focus:ring-[#111111] transition-colors min-h-[40px] ${
          error ? 'border-[#DC2626]' : ''
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-[#DC2626]">{error}</p>}
      {!error && hint && <p className="text-xs text-[#737373]">{hint}</p>}
    </div>
  );
};
