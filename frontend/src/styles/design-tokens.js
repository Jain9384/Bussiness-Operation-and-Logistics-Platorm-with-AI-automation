/**
 * Design Tokens - Navy/Cyan Innovation Theme
 * 
 * Updated color system for next-generation logistics platform.
 * Inspired by DHL's ML-driven operations and modern control centers.
 * 
 * Primary: Deep navy for stability and trust
 * Secondary: Electric cyan for technology and modernity
 * Semantic: Crimson/Amber/Emerald for status
 */

export const colors = {
    // Backgrounds - Navy palette
    bg: {
        primary: '#0A0E1A',        // Deepest navy - main background
        secondary: '#1A2332',      // Deep navy - elevated surfaces
        tertiary: '#2A3444',       // Medium navy - hover states
        elevated: '#3A4556',       // Light navy - elevated components
        hover: '#2A3444',          // Hover overlay
    },

    // Text - High contrast for navy background
    text: {
        primary: '#F8FAFC',        // Near white - primary text
        secondary: '#CBD5E1',      // Light gray - secondary text
        tertiary: '#94A3B8',       // Medium gray - tertiary text
        disabled: '#64748B',       // Dark gray - disabled state
        inverse: '#0A0E1A',        // For light backgrounds
    },

    // Borders - Subtle navy tones
    border: {
        default: '#2A3444',        // Default border
        subtle: '#1A2332',         // Subtle border
        strong: '#3A4556',         // Strong border
        focus: '#00D4FF',          // Electric cyan focus
    },

    // Primary - Electric cyan
    primary: {
        default: '#00D4FF',        // Electric cyan
        hover: '#00B8E6',          // Darker cyan on hover
        active: '#009CCC',         // Darkest cyan on active
        subtle: '#0A4A5C',         // Subtle cyan background
    },

    // Severity - Semantic colors
    severity: {
        critical: '#DC2626',       // Crimson - critical issues
        high: '#3B82F6',           // Amber - high priority
        medium: '#3B82F6',         // Blue - medium priority
        info: '#6B7280',           // Gray - informational
    },

    // Status - Operational states
    status: {
        active: '#10B981',         // Emerald - active/online/healthy
        inactive: '#6B7280',       // Gray - inactive/offline
        warning: '#3B82F6',        // Amber - warning
        error: '#DC2626',          // Crimson - error
        success: '#10B981',        // Emerald - success
        pending: '#00D4FF',        // Cyan - pending
    },

    // Accent colors
    accent: {
        amber: '#3B82F6',
        purple: '#8B5CF6',
        teal: '#14B8A6',
        orange: '#3B82F6',
        cyan: '#00D4FF',
    },

    // Gradients
    gradients: {
        navyToCyan: 'linear-gradient(135deg, #1A2332 0%, #00D4FF 100%)',
        cyanGlow: 'linear-gradient(135deg, #00D4FF20 0%, #00D4FF40 100%)',
        healthyPulse: 'linear-gradient(135deg, #10B98120 0%, #10B98140 100%)',
        warningPulse: 'linear-gradient(135deg, #3B82F620 0%, #3B82F640 100%)',
        criticalPulse: 'linear-gradient(135deg, #DC262620 0%, #DC262640 100%)',
    },
};

export const typography = {
    // Font families
    fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['SF Mono', 'Monaco', 'Consolas', 'monospace'],
    },

    // Font sizes (in rem)
    fontSize: {
        display: '2rem',        // 32px - Large displays
        h1: '1.5rem',          // 24px - Page titles
        h2: '1.25rem',         // 20px - Section titles
        h3: '1.125rem',        // 18px - Subsection titles
        body: '0.875rem',      // 14px - Body text
        label: '0.75rem',      // 12px - Labels
        caption: '0.6875rem',  // 11px - Captions
    },

    // Font weights
    fontWeight: {
        regular: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
    },

    // Line heights
    lineHeight: {
        tight: 1.2,
        normal: 1.5,
        relaxed: 1.75,
    },
};

export const spacing = {
    // Base spacing unit: 4px
    base: 4,

    // Component spacing
    component: {
        xs: '0.25rem',   // 4px
        sm: '0.5rem',    // 8px
        md: '0.75rem',   // 12px
        lg: '1rem',      // 16px
        xl: '1.5rem',    // 24px
        '2xl': '2rem',   // 32px
    },

    // Layout spacing
    layout: {
        rail: '56px',           // Operations rail width
        commandBar: '56px',     // Command bar height
        gutter: '1.5rem',       // 24px - Page gutters
        section: '2rem',        // 32px - Section spacing
    },
};

export const effects = {
    // Border radius
    borderRadius: {
        none: '0',
        sm: '0.25rem',    // 4px
        md: '0.375rem',   // 6px
        lg: '0.5rem',     // 8px
        xl: '0.75rem',    // 12px
        full: '9999px',   // Fully rounded
    },

    // Shadows - Enhanced for navy background
    shadow: {
        none: 'none',
        sm: '0 1px 2px 0 rgba(0, 212, 255, 0.1)',
        md: '0 4px 6px -1px rgba(0, 212, 255, 0.15)',
        lg: '0 10px 15px -3px rgba(0, 212, 255, 0.2)',
        cyan: '0 0 20px rgba(0, 212, 255, 0.3)',
        glow: '0 0 30px rgba(0, 212, 255, 0.5)',
    },

    // Transitions
    transition: {
        fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
        normal: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
        slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
    },

    // Animations
    animations: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        breathe: 'breathe 3s ease-in-out infinite',
        glow: 'glow 2s ease-in-out infinite',
    },
};

export const zIndex = {
    base: 0,
    dropdown: 1000,
    sticky: 1100,
    modal: 1200,
    popover: 1300,
    tooltip: 1400,
};

// Severity visual rules
export const severityRules = {
    critical: {
        color: colors.severity.critical,
        bgColor: 'rgba(220, 38, 38, 0.1)',
        borderColor: colors.severity.critical,
        icon: 'AlertTriangle',
    },
    high: {
        color: colors.severity.high,
        bgColor: 'rgba(245, 158, 11, 0.1)',
        borderColor: colors.severity.high,
        icon: 'AlertCircle',
    },
    medium: {
        color: colors.severity.medium,
        bgColor: 'rgba(59, 130, 246, 0.1)',
        borderColor: colors.severity.medium,
        icon: 'Info',
    },
    info: {
        color: colors.severity.info,
        bgColor: 'rgba(107, 114, 128, 0.1)',
        borderColor: colors.severity.info,
        icon: 'Info',
    },
};

// Status visual rules
export const statusRules = {
    active: {
        color: colors.status.active,
        bgColor: 'rgba(16, 185, 129, 0.1)',
        label: 'Active',
    },
    inactive: {
        color: colors.status.inactive,
        bgColor: 'rgba(107, 114, 128, 0.1)',
        label: 'Inactive',
    },
    warning: {
        color: colors.status.warning,
        bgColor: 'rgba(245, 158, 11, 0.1)',
        label: 'Warning',
    },
    error: {
        color: colors.status.error,
        bgColor: 'rgba(220, 38, 38, 0.1)',
        label: 'Error',
    },
    success: {
        color: colors.status.success,
        bgColor: 'rgba(16, 185, 129, 0.1)',
        label: 'Success',
    },
    pending: {
        color: colors.status.pending,
        bgColor: 'rgba(0, 212, 255, 0.1)',
        label: 'Pending',
    },
};

export default {
    colors,
    typography,
    spacing,
    effects,
    zIndex,
    severityRules,
    statusRules,
};
