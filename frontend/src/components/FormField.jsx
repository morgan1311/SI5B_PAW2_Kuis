import { AlertCircle } from 'lucide-react';

export default function FormField({
  id,
  label,
  required = false,
  error,
  helper,
  children,
  className = '',
}) {
  return (
    <div className={`field${className ? ` ${className}` : ''}`}>
      <label className="field-label" htmlFor={id}>
        <span>{label}</span>
        {required && (
          <span className="required-mark" aria-hidden="true">
            {' '}*
          </span>
        )}
      </label>

      {children}

      {error ? (
        <p id={`${id}-error`} className="field-error" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helper ? (
        <p id={`${id}-helper`} className="field-helper">
          {helper}
        </p>
      ) : null}
    </div>
  );
}
