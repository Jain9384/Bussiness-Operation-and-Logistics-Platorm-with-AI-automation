import React from 'react';

/**
 * Input Component - Form input field
 * 
 * Professional input component with dark theme styling.
 * Supports various states and types.
 * 
 * @param {string} type - Input type (text, email, password, etc.)
 * @param {string} label - Input label
 * @param {string} error - Error message
 * @param {string} placeholder - Placeholder text
 * @param {boolean} fullWidth - Full width input
 */

const Input = React.forwardRef(({
    type = 'text',
    label,
    error,
    placeholder,
    fullWidth = false,
    className = '',
    ...props
}, ref) => {
    // Base input styles
    const baseStyles = 'bg-bg-tertiary border text-text-primary placeholder-text-tertiary rounded-md transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-border-focus disabled:opacity-50 disabled:cursor-not-allowed';

    // State styles
    const stateStyles = error
        ? 'border-severity-critical focus:border-severity-critical'
        : 'border-border-default focus:border-border-focus';

    // Size styles
    const sizeStyles = 'px-3 py-2 text-body';

    // Width style
    const widthStyle = fullWidth ? 'w-full' : '';

    const combinedClassName = `
    ${baseStyles}
    ${stateStyles}
    ${sizeStyles}
    ${widthStyle}
    ${className}
  `.trim();

    return (
        <div className={fullWidth ? 'w-full' : ''}>
            {label && (
                <label className="block text-label font-medium text-text-secondary mb-1.5">
                    {label}
                </label>
            )}
            <input
                ref={ref}
                type={type}
                placeholder={placeholder}
                className={combinedClassName}
                {...props}
            />
            {error && (
                <p className="mt-1.5 text-caption text-severity-critical">
                    {error}
                </p>
            )}
        </div>
    );
});

Input.displayName = 'Input';

export default Input;
