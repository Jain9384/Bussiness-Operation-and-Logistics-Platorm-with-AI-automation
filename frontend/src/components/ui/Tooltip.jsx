import React, { useState } from 'react';

/**
 * Tooltip Component - Hover tooltip
 * 
 * Professional tooltip for displaying additional information on hover.
 * Used primarily for Operations Rail icon labels.
 * 
 * @param {ReactNode} children - Element to attach tooltip to
 * @param {string} content - Tooltip text content
 * @param {string} position - 'top' | 'right' | 'bottom' | 'left'
 */

const Tooltip = ({
    children,
    content,
    position = 'right',
    className = '',
}) => {
    const [isVisible, setIsVisible] = useState(false);

    // Position styles
    const positionStyles = {
        top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
        right: 'left-full top-1/2 -translate-y-1/2 ml-2',
        bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
        left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    };

    // Arrow styles
    const arrowStyles = {
        top: 'top-full left-1/2 -translate-x-1/2 border-t-bg-elevated border-l-transparent border-r-transparent border-b-transparent',
        right: 'right-full top-1/2 -translate-y-1/2 border-r-bg-elevated border-t-transparent border-b-transparent border-l-transparent',
        bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-bg-elevated border-l-transparent border-r-transparent border-t-transparent',
        left: 'left-full top-1/2 -translate-y-1/2 border-l-bg-elevated border-t-transparent border-b-transparent border-r-transparent',
    };

    if (!content) return children;

    return (
        <div
            className="relative inline-block"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}
            {isVisible && (
                <div
                    className={`
            absolute z-tooltip whitespace-nowrap
            ${positionStyles[position]}
            ${className}
          `}
                >
                    <div className="bg-bg-elevated text-text-primary text-label px-3 py-1.5 rounded-md shadow-md border border-border-default">
                        {content}
                    </div>
                    <div
                        className={`
              absolute w-0 h-0 border-4
              ${arrowStyles[position]}
            `}
                    />
                </div>
            )}
        </div>
    );
};

export default Tooltip;
