/**
 * Reusable Form Input Component
 * Provides real-time validation feedback and error messages
 */

import { useState, useCallback } from 'react';
import { validators } from '../utils/validators';

const FormInput = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  required = false,
  validator,
  disabled = false,
  className = '',
  errorMessage = '',
  showError = false,
  autoComplete,
  pattern,
  maxLength,
  minLength,
  icon: Icon,
  hint
}) => {
  const [touched, setTouched] = useState(false);
  const [validationError, setValidationError] = useState('');

  // Handle input blur event
  const handleBlur = (e) => {
    setTouched(true);
    if (validator) {
      const validation = validator(e.target.value);
      setValidationError(validation.message || '');
    }
    if (onBlur) onBlur(e);
  };

  const handleChange = (e) => {
    const newValue = e.target.value;
    onChange(e);

    // Real-time validation (only if touched)
    if (touched && validator) {
      const validation = validator(newValue);
      setValidationError(validation.message || '');
    }
  };

  const hasError = showError || (touched && validationError);
  const displayError = errorMessage || validationError;

  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <Icon size={20} />
          </div>
        )}

        <input
          type={type}
          name={name}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          pattern={pattern}
          maxLength={maxLength}
          minLength={minLength}
          className={`
            w-full px-3 py-2 border rounded-lg transition-all
            ${Icon ? 'pl-10' : ''}
            ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}
            ${hasError 
              ? 'border-red-500 focus:ring-2 focus:ring-red-200 focus:border-red-500' 
              : 'border-gray-300 focus:ring-2 focus:ring-blue-200 focus:border-blue-500'
            }
            focus:outline-none
          `}
        />
      </div>

      {/* Validation Error Message */}
      {hasError && displayError && (
        <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
          <span>⚠</span>
          {displayError}
        </p>
      )}

      {/* Hint Text */}
      {hint && !hasError && (
        <p className="text-sm text-gray-500 mt-1">
          {hint}
        </p>
      )}
    </div>
  );
};

export default FormInput;

/**
 * USAGE EXAMPLE:
 * 
 * import FormInput from './components/FormInput';
 * import { validators } from './utils/validators';
 * 
 * <FormInput
 *   label="Email"
 *   type="email"
 *   name="email"
 *   value={email}
 *   onChange={(e) => setEmail(e.target.value)}
 *   placeholder="you@example.com"
 *   validator={validators.email}
 *   showError={touched && !email}
 *   required
 * />
 */
