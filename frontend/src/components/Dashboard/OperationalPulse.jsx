import React, { useState, useEffect } from 'react';
import { Icon, IconNames } from '../ui';

/**
 * Operational Pulse - Signature Feature
 * 
 * Central circular display showing real-time platform health.
 * Inspired by DHL's ML-driven operations and Cognitops' Performance Pulse.
 * 
 * Features:
 * - Real-time health scoring
 * - Radiating spokes to operational zones
 * - Color-coded status (Emerald/Amber/Crimson)
 * - Heartbeat animation
 * - Touch/hover expansion
 */

const OperationalPulse = ({ metrics }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [pulseIntensity, setPulseIntensity] = useState(1);

    // Calculate overall health score (0-100)
    const calculateHealthScore = () => {
        if (!metrics) return 85; // Default healthy state

        const {
            activeDeliveries = 0,
            totalOrders = 0,
            delayedOrders = 0,
            systemStatus = 'online'
        } = metrics;

        let score = 100;

        // Deduct points for delays
        if (totalOrders > 0) {
            const delayRate = (delayedOrders / totalOrders) * 100;
            score -= delayRate * 0.5; // 50% weight on delays
        }

        // Deduct points for system issues
        if (systemStatus !== 'online') score -= 20;

        // Bonus for high activity
        if (activeDeliveries > 20) score = Math.min(100, score + 5);

        return Math.max(0, Math.min(100, Math.round(score)));
    };

    const healthScore = calculateHealthScore();

    // Determine health status
    const getHealthStatus = (score) => {
        if (score >= 80) return { status: 'healthy', color: '#10B981', label: 'Optimal' };
        if (score >= 60) return { status: 'warning', color: '#3B82F6', label: 'Warning' };
        return { status: 'critical', color: '#DC2626', label: 'Critical' };
    };

    const health = getHealthStatus(healthScore);

    // Pulse animation based on activity
    useEffect(() => {
        const interval = setInterval(() => {
            setPulseIntensity(prev => (prev === 1 ? 1.05 : 1));
        }, 1000); // Heartbeat every second

        return () => clearInterval(interval);
    }, []);

    // Operational zones
    const zones = [
        { name: 'Fleet', icon: IconNames.TRUCK, value: metrics?.activeDeliveries || 0, status: 'healthy' },
        { name: 'Warehouse', icon: IconNames.BOXES, value: metrics?.inventoryLevel || 0, status: 'healthy' },
        { name: 'Orders', icon: IconNames.PACKAGE, value: metrics?.totalOrders || 0, status: health.status },
        { name: 'Alerts', icon: IconNames.BELL, value: metrics?.activeAlerts || 0, status: metrics?.activeAlerts > 5 ? 'warning' : 'healthy' },
    ];

    return (
        <div className="relative flex items-center justify-center">
            {/* Central Pulse Circle */}
            <div
                className="relative cursor-pointer"
                onMouseEnter={() => setIsExpanded(true)}
                onMouseLeave={() => setIsExpanded(false)}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                {/* Outer glow ring */}
                <div
                    className="absolute inset-0 rounded-full blur-xl opacity-30 transition-all duration-1000"
                    style={{
                        backgroundColor: health.color,
                        transform: `scale(${pulseIntensity})`,
                    }}
                />

                {/* Main circle */}
                <div
                    className="relative w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300"
                    style={{
                        background: `linear-gradient(135deg, ${health.color}20, ${health.color}40)`,
                        border: `3px solid ${health.color}`,
                        transform: isExpanded ? 'scale(1.1)' : 'scale(1)',
                    }}
                >
                    {/* Inner pulse */}
                    <div
                        className="absolute inset-4 rounded-full transition-all duration-1000"
                        style={{
                            backgroundColor: `${health.color}30`,
                            transform: `scale(${pulseIntensity})`,
                        }}
                    />

                    {/* Score display */}
                    <div className="relative z-10 text-center">
                        <div className="text-h1 font-bold" style={{ color: health.color }}>
                            {healthScore}
                        </div>
                        <div className="text-caption text-text-tertiary">HEALTH</div>
                    </div>
                </div>

                {/* Status label */}
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
                    <div
                        className="text-label font-semibold"
                        style={{ color: health.color }}
                    >
                        {health.label}
                    </div>
                </div>
            </div>

            {/* Radiating spokes to zones */}
            {isExpanded && (
                <div className="absolute inset-0 pointer-events-none">
                    {zones.map((zone, index) => {
                        const angle = (index * 90) - 45; // Spread evenly
                        const distance = 120;
                        const x = Math.cos((angle * Math.PI) / 180) * distance;
                        const y = Math.sin((angle * Math.PI) / 180) * distance;

                        const zoneHealth = getHealthStatus(zone.status === 'healthy' ? 90 : zone.status === 'warning' ? 65 : 40);

                        return (
                            <div
                                key={zone.name}
                                className="absolute top-1/2 left-1/2 transition-all duration-500"
                                style={{
                                    transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                                }}
                            >
                                {/* Connecting line */}
                                <svg
                                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                                    style={{
                                        width: Math.abs(x) + 20,
                                        height: Math.abs(y) + 20,
                                    }}
                                >
                                    <line
                                        x1={x > 0 ? 0 : Math.abs(x)}
                                        y1={y > 0 ? 0 : Math.abs(y)}
                                        x2={x > 0 ? Math.abs(x) : 0}
                                        y2={y > 0 ? Math.abs(y) : 0}
                                        stroke={zoneHealth.color}
                                        strokeWidth="2"
                                        strokeDasharray="4 4"
                                        opacity="0.5"
                                    />
                                </svg>

                                {/* Zone indicator */}
                                <div
                                    className="bg-bg-secondary border-2 rounded-lg p-3 shadow-lg pointer-events-auto cursor-pointer hover:scale-105 transition-transform"
                                    style={{ borderColor: zoneHealth.color }}
                                >
                                    <div className="flex items-center gap-2">
                                        <Icon name={zone.icon} size="md" style={{ color: zoneHealth.color }} />
                                        <div>
                                            <div className="text-caption text-text-tertiary">{zone.name}</div>
                                            <div className="text-body font-bold text-text-primary">{zone.value}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default OperationalPulse;
