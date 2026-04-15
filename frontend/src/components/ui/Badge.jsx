import React from 'react';

/**
 * Badge Component - Status and severity indicators
 * 
 * Professional badge component for displaying status, severity, and role information.
 * Uses design tokens for consistent coloring.
 * 
 * @param {string} type - 'severity' | 'status' | 'role' | 'custom'
 * @param {string} value - The severity/status/role value
 * @param {string} size - 'sm' | 'md'
 * @param {string} label - Optional custom label
 */

const Badge = ({
    type = 'status',
    value,
    size = 'sm',
    label,
    className = '',
}) => {
    // Base styles
    const baseStyles = 'inline-flex items-center font-medium rounded-full';

    // Size styles
    const sizeStyles = {
        sm: 'px-2 py-0.5 text-caption',
        md: 'px-3 py-1 text-label',
    };

    // Severity colors
    const severityColors = {
        critical: 'bg-severity-critical/10 text-severity-critical border border-severity-critical/20',
        high: 'bg-severity-high/10 text-severity-high border border-severity-high/20',
        medium: 'bg-severity-medium/10 text-severity-medium border border-severity-medium/20',
        info: 'bg-severity-info/10 text-severity-info border border-severity-info/20',
    };

    // Status colors
    const statusColors = {
        active: 'bg-status-active/10 text-status-active border border-status-active/20',
        inactive: 'bg-status-inactive/10 text-status-inactive border border-status-inactive/20',
        warning: 'bg-status-warning/10 text-status-warning border border-status-warning/20',
        error: 'bg-status-error/10 text-status-error border border-status-error/20',
        success: 'bg-status-success/10 text-status-success border border-status-success/20',
        pending: 'bg-status-pending/10 text-status-pending border border-status-pending/20',
    };

    // Role colors
    const roleColors = {
        admin: 'bg-accent-purple/10 text-accent-purple border border-accent-purple/20',
        manager: 'bg-primary/10 text-primary border border-primary/20',
        warehouse: 'bg-accent-orange/10 text-accent-orange border border-accent-orange/20',
        delivery: 'bg-accent-teal/10 text-accent-teal border border-accent-teal/20',
    };

    // Get color based on type
    let colorClass = '';
    if (type === 'severity') {
        colorClass = severityColors[value?.toLowerCase()] || severityColors.info;
    } else if (type === 'status') {
        colorClass = statusColors[value?.toLowerCase()] || statusColors.inactive;
    } else if (type === 'role') {
        colorClass = roleColors[value?.toLowerCase()] || 'bg-bg-tertiary text-text-secondary border border-border-default';
    } else {
        colorClass = 'bg-bg-tertiary text-text-secondary border border-border-default';
    }

    const combinedClassName = `
    ${baseStyles}
    ${sizeStyles[size]}
    ${colorClass}
    ${className}
  `.trim();

    // Display label
    const displayLabel = label || value;

    return (
        <span className={combinedClassName}>
            {displayLabel}
        </span>
    );
};

export default Badge;
