import React from 'react';

/**
 * Button Component - Enterprise UI primitive
 * 
 * Professional button component with multiple variants and states.
 * Follows control room aesthetic with minimal styling.
 * 
 * @param {string} variant - 'primary' | 'secondary' | 'ghost' | 'danger'
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {boolean} disabled - Disabled state
 * @param {boolean} fullWidth - Full width button
 * @param {ReactNode} children - Button content
 */

const Button = ({
    variant = 'primary',
    size = 'md',
    disabled = false,
    fullWidth = false,
    className = '',
    children,
    ...props
}) => {
    // Base styles (includes micro-animation)
    const baseStyles = 'button-interactive inline-flex items-center justify-center font-medium transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-border-focus focus:ring-offset-2 focus:ring-offset-bg-primary disabled:opacity-50 disabled:cursor-not-allowed';

    // Variant styles
    const variantStyles = {
        primary: 'bg-primary text-white hover:bg-primary-hover active:bg-primary-active',
        secondary: 'bg-bg-tertiary text-text-primary hover:bg-bg-elevated border border-border-default',
        ghost: 'bg-transparent text-text-primary hover:bg-bg-hover',
        danger: 'bg-severity-critical text-white hover:bg-red-600 active:bg-red-700',
    };

    // Size styles
    const sizeStyles = {
        sm: 'px-3 py-1.5 text-label rounded-md',
        md: 'px-4 py-2 text-body rounded-md',
        lg: 'px-6 py-3 text-body rounded-lg',
    };

    // Width style
    const widthStyle = fullWidth ? 'w-full' : '';

    const combinedClassName = `
    ${baseStyles}
    ${variantStyles[variant]}
    ${sizeStyles[size]}
    ${widthStyle}
    ${className}
  `.trim();

    return (
        <button
            className={combinedClassName}
            disabled={disabled}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
