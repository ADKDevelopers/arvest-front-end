import React, { useEffect, useState } from 'react';

interface NumericInputProps {
  value: number | '';
  onChange: (value: number | '') => void;
  allowDecimal?: boolean;
  min?: number;
  placeholder?: string;
  className?: string;
  required?: boolean;
  id?: string;
}

/**
 * Controlled numeric input that stores an internal string buffer while typing,
 * preventing the classic `Number("") -> 0 -> "05"` leading-zero bug.
 */
export const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onChange,
  allowDecimal = true,
  min = 0,
  placeholder = '0',
  className = '',
  required = false,
  id,
}) => {
  const [raw, setRaw] = useState<string>(() => (value === '' ? '' : String(value)));

  useEffect(() => {
    const numericRaw = raw === '' ? '' : Number(raw);
    if (value !== numericRaw) {
      setRaw(value === '' ? '' : String(value));
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;

    if (next === '') {
      setRaw('');
      onChange('');
      return;
    }

    const pattern = allowDecimal ? /^\d*\.?\d*$/ : /^\d*$/;
    if (!pattern.test(next)) return;

    // Strip redundant leading zeros like "05" -> "5", while keeping "0." or "0"
    let normalized = next;
    if (next.length > 1 && next.startsWith('0') && next[1] !== '.') {
      normalized = next.replace(/^0+/, '') || '0';
    }

    setRaw(normalized);

    if (normalized === '.') {
      return;
    }

    const parsed = Number(normalized);
    if (!Number.isNaN(parsed)) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    if (raw === '' || raw === '.') {
      setRaw('');
      onChange('');
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      const clamped = min !== undefined && parsed < min ? min : parsed;
      setRaw(String(clamped));
      onChange(clamped);
    }
  };

  return (
    <input
      id={id}
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      required={required}
      value={raw}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={placeholder}
      className={className}
    />
  );
};
