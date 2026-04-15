import React from 'react';
import { Package, Truck, MapPin, CheckCircle, Clock, Shield } from 'lucide-react';

export default function DeliveryTimeline({ phases = [], currentPhase = 2 }) {
    const defaultPhases = [
        {
            id: 1,
            name: 'Order Placed',
            icon: Package,
            date: '2024-02-01',
            status: 'completed'
        },
        {
            id: 2,
            name: 'Material Sourcing',
            icon: MapPin,
            date: '2024-02-02',
            status: 'completed'
        },
        {
            id: 3,
            name: 'Quality Check',
            icon: Shield,
            date: '2024-02-03',
            status: 'current'
        },
        {
            id: 4,
            name: 'In Transit',
            icon: Truck,
            date: '2024-02-04',
            status: 'pending'
        },
        {
            id: 5,
            name: 'Delivered',
            icon: CheckCircle,
            date: 'Expected: 2024-02-05',
            status: 'pending'
        }
    ];

    const timelinePhases = phases.length > 0 ? phases : defaultPhases;
    const progress = ((currentPhase - 1) / (timelinePhases.length - 1)) * 100;

    return (
        <div className="delivery-timeline-container">
            <div className="timeline-wrapper">
                {/* Progress Bar Background */}
                <div className="timeline-track">
                    <div
                        className="timeline-progress"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Timeline Phases */}
                <div className="timeline-phases">
                    {timelinePhases.map((phase, index) => {
                        const Icon = phase.icon;
                        const isCompleted = phase.status === 'completed';
                        const isCurrent = phase.status === 'current';
                        const isPending = phase.status === 'pending';

                        return (
                            <div
                                key={phase.id}
                                className={`timeline-phase ${phase.status}`}
                            >
                                {/* Phase Marker */}
                                <div className={`phase-marker ${phase.status}`}>
                                    {isCompleted && (
                                        <CheckCircle className="w-5 h-5 text-white" />
                                    )}
                                    {isCurrent && (
                                        <div className="current-pulse">
                                            <Icon className="w-5 h-5 text-white relative z-10" />
                                        </div>
                                    )}
                                    {isPending && (
                                        <Icon className="w-5 h-5 text-gray-400" />
                                    )}
                                </div>

                                {/* Phase Info */}
                                <div className="phase-info">
                                    <div className={`phase-name ${phase.status}`}>
                                        {phase.name}
                                    </div>
                                    <div className="phase-date">
                                        {phase.date}
                                    </div>
                                </div>

                                {/* Animated Truck (only on In Transit phase) */}
                                {phase.name === 'In Transit' && isCurrent && (
                                    <div className="truck-animation">
                                        <Truck className="w-6 h-6 text-blue-500" />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <style jsx>{`
                .delivery-timeline-container {
                    padding: 2rem 0;
                    width: 100%;
                }

                .timeline-wrapper {
                    position: relative;
                    padding: 2rem 0;
                }

                .timeline-track {
                    position: absolute;
                    top: 50%;
                    left: 0;
                    right: 0;
                    height: 4px;
                    background: #E5E7EB;
                    border-radius: 2px;
                    transform: translateY(-50%);
                }

                .timeline-progress {
                    height: 100%;
                    background: linear-gradient(90deg, #3B82F6 0%, #C46A2B 100%);
                    border-radius: 2px;
                    transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                }

                .timeline-progress::after {
                    content: '';
                    position: absolute;
                    right: 0;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 12px;
                    height: 12px;
                    background: #C46A2B;
                    border-radius: 50%;
                    box-shadow: 0 0 0 4px rgba(196, 106, 43, 0.2);
                    animation: pulse-progress 2s ease-in-out infinite;
                }

                @keyframes pulse-progress {
                    0%, 100% {
                        box-shadow: 0 0 0 4px rgba(196, 106, 43, 0.2);
                    }
                    50% {
                        box-shadow: 0 0 0 8px rgba(196, 106, 43, 0.1);
                    }
                }

                .timeline-phases {
                    display: flex;
                    justify-content: space-between;
                    position: relative;
                    z-index: 1;
                }

                .timeline-phase {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    flex: 1;
                    position: relative;
                }

                .phase-marker {
                    width: 48px;
                    height: 48px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: white;
                    border: 3px solid #E5E7EB;
                    margin-bottom: 1rem;
                    transition: all 0.3s ease;
                    position: relative;
                    z-index: 2;
                }

                .phase-marker.completed {
                    background: #10B981;
                    border-color: #10B981;
                    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
                }

                .phase-marker.current {
                    background: #3B82F6;
                    border-color: #3B82F6;
                    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
                }

                .phase-marker.pending {
                    background: white;
                    border-color: #E5E7EB;
                }

                .current-pulse {
                    position: relative;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .current-pulse::before {
                    content: '';
                    position: absolute;
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    background: #3B82F6;
                    animation: pulse-ring 2s ease-out infinite;
                }

                @keyframes pulse-ring {
                    0% {
                        transform: scale(1);
                        opacity: 0.5;
                    }
                    100% {
                        transform: scale(2);
                        opacity: 0;
                    }
                }

                .phase-info {
                    text-align: center;
                    max-width: 120px;
                }

                .phase-name {
                    font-size: 0.875rem;
                    font-weight: 600;
                    margin-bottom: 0.25rem;
                    color: #6B7280;
                }

                .phase-name.completed {
                    color: #10B981;
                }

                .phase-name.current {
                    color: #3B82F6;
                }

                .phase-date {
                    font-size: 0.75rem;
                    color: #9CA3AF;
                }

                .truck-animation {
                    position: absolute;
                    top: -60px;
                    animation: truck-move 3s ease-in-out infinite;
                }

                @keyframes truck-move {
                    0%, 100% {
                        transform: translateX(-10px);
                    }
                    50% {
                        transform: translateX(10px);
                    }
                }

                /* Responsive */
                @media (max-width: 768px) {
                    .timeline-phases {
                        flex-direction: column;
                        gap: 2rem;
                    }

                    .timeline-track {
                        width: 4px;
                        height: 100%;
                        left: 24px;
                        top: 0;
                    }

                    .timeline-progress {
                        width: 100% !important;
                    }

                    .timeline-phase {
                        flex-direction: row;
                        justify-content: flex-start;
                        gap: 1rem;
                    }

                    .phase-info {
                        text-align: left;
                    }
                }

                /* Accessibility */
                @media (prefers-reduced-motion: reduce) {
                    .timeline-progress,
                    .phase-marker,
                    .truck-animation {
                        transition: none;
                        animation: none;
                    }
                }
            `}</style>
        </div>
    );
}
