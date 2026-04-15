import React from 'react';

/**
 * Panel Component - Elevated surface container
 * 
 * Professional panel/card component for grouping content.
 * Minimal styling following control room aesthetic.
 * 
 * @param {string} variant - 'default' | 'elevated' | 'bordered'
 * @param {string} padding - 'none' | 'sm' | 'md' | 'lg'
 * @param {boolean} interactive - Enable hover lift and focus glow
 * @param {ReactNode} children - Panel content
 */

const Panel = ({
    variant = 'default',
    padding = 'md',
    interactive = false,
    className = '',
    children,
    ...props
}) => {
    // Base styles
    const baseStyles = 'rounded-lg';

    // Variant styles
    const variantStyles = {
        default: 'bg-bg-secondary',
        elevated: 'bg-bg-tertiary',
        bordered: 'bg-bg-secondary border border-border-default',
    };

    // Padding styles
    const paddingStyles = {
        none: '',
        sm: 'p-3',
        md: 'p-4',
        lg: 'p-6',
    };

    // Interactive styles (micro-animations)
    const interactiveStyles = interactive ? 'interactive-card' : '';

    const combinedClassName = `
    ${baseStyles}
    ${variantStyles[variant]}
    ${paddingStyles[padding]}
    ${interactiveStyles}
    ${className}
  `.trim();

    return (
        <div className={combinedClassName} {...props}>
            {children}
        </div>
    );
};

export default Panel;
