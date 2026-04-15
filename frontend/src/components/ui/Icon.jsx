import React from 'react';
import * as LucideIcons from 'lucide-react';

/**
 * Icon Component - Wrapper for Lucide React icons
 * 
 * Provides consistent sizing and styling for all icons across the platform.
 * Uses Lucide React icon library for professional, stroke-based icons.
 * 
 * @param {string} name - Name of the Lucide icon (e.g., 'LayoutDashboard', 'Activity')
 * @param {string} size - Size variant: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
 * @param {string} className - Additional Tailwind classes
 */

const Icon = ({ name, size = 'md', className = '', ...props }) => {
    // Get the icon component from Lucide
    const IconComponent = LucideIcons[name];

    if (!IconComponent) {
        console.warn(`Icon "${name}" not found in Lucide icons`);
        return null;
    }

    // Size mapping
    const sizeMap = {
        xs: 12,
        sm: 16,
        md: 20,
        lg: 24,
        xl: 32,
    };

    const iconSize = sizeMap[size] || sizeMap.md;

    return (
        <IconComponent
            size={iconSize}
            className={`inline-block ${className}`}
            {...props}
        />
    );
};

export default Icon;

// Icon name constants for easy reference
export const IconNames = {
    // Navigation
    DASHBOARD: 'LayoutDashboard',
    EVENTS: 'Activity',
    ORDERS: 'ClipboardList',
    INVENTORY: 'Boxes',
    RISK: 'AlertTriangle',
    ANALYTICS: 'LineChart',
    EMPLOYEES: 'Users',
    AUDIT: 'ShieldCheck',
    SETTINGS: 'Settings',

    // Actions
    SEARCH: 'Search',
    BELL: 'Bell',
    PLUS: 'Plus',
    EDIT: 'Edit',
    TRASH: 'Trash2',
    DOWNLOAD: 'Download',
    UPLOAD: 'Upload',
    REFRESH: 'RefreshCw',
    FILTER: 'Filter',

    // Status
    CHECK: 'Check',
    X: 'X',
    ALERT_CIRCLE: 'AlertCircle',
    ALERT_TRIANGLE: 'AlertTriangle',
    INFO: 'Info',
    TRENDING_UP: 'TrendingUp',
    TRENDING_DOWN: 'TrendingDown',
    SPARKLES: 'Sparkles',

    // Navigation arrows
    CHEVRON_LEFT: 'ChevronLeft',
    CHEVRON_RIGHT: 'ChevronRight',
    CHEVRON_UP: 'ChevronUp',
    CHEVRON_DOWN: 'ChevronDown',
    ARROW_LEFT: 'ArrowLeft',
    ARROW_RIGHT: 'ArrowRight',

    // Misc
    MORE_VERTICAL: 'MoreVertical',
    MORE_HORIZONTAL: 'MoreHorizontal',
    EYE: 'Eye',
    EYE_OFF: 'EyeOff',
    CALENDAR: 'Calendar',
    CLOCK: 'Clock',
    MAP_PIN: 'MapPin',
    TRUCK: 'Truck',
    PACKAGE: 'Package',
    BRIEFCASE: 'Briefcase',
    BUILDING: 'Building2',
    LINE_CHART: 'LineChart',
    BOXES: 'Boxes',
    SHIELD: 'Shield',
    WARNING: 'AlertTriangle',
    SHOPPING_CART: 'ShoppingCart',
    BAR_CHART: 'BarChart3',
    SHOPPING_BAG: 'ShoppingBag',
    MAIL: 'Mail',
    MAP: 'Map',
    CLOUD_RAIN: 'CloudRain',
    CHECK_CIRCLE: 'CheckCircle',
};
