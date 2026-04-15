import React from 'react';
import { useCountUp } from '../../hooks/useCountUp';

/**
 * Individual Stat Card Component
 */
function StatCard({ stat, index, stagger, duration }) {
    const Icon = stat.icon;
    const { count, ref } = useCountUp(stat.value, {
        duration: duration + (stagger ? index * 200 : 0),
        decimals: stat.decimals || 0,
        prefix: stat.prefix || '',
        suffix: stat.suffix || '',
        threshold: 0.3,
    });

    return (
        <div
            ref={ref}
            className="stat-card animate-on-scroll"
            style={{
                animationDelay: stagger ? `${index * 100}ms` : '0ms',
            }}
        >
            {Icon && (
                <div className="stat-icon">
                    <Icon className="w-8 h-8" />
                </div>
            )}
            <div className="stat-value">{count}</div>
            <div className="stat-label">{stat.label}</div>

            <style jsx>{`
                .stat-card {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    padding: 2rem 1.5rem;
                    background: white;
                    border-radius: 0.75rem;
                    box-shadow: 0 4px 8px -1px rgba(0, 0, 0, 0.08);
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    opacity: 0;
                }

                .stat-card.visible {
                    opacity: 1;
                    animation: stat-reveal 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                }

                @keyframes stat-reveal {
                    from {
                        opacity: 0;
                        transform: translateY(20px) scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }

                .stat-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 12px 24px -8px rgba(0, 0, 0, 0.15);
                }

                .stat-icon {
                    width: 64px;
                    height: 64px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #3B82F6 0%, #C46A2B 100%);
                    border-radius: 50%;
                    color: white;
                    margin-bottom: 1rem;
                    transition: transform 0.3s ease;
                }

                .stat-card:hover .stat-icon {
                    transform: scale(1.1) rotate(5deg);
                }

                .stat-value {
                    font-family: 'Outfit', sans-serif;
                    font-size: 2.5rem;
                    font-weight: 700;
                    color: #0E1A2B;
                    line-height: 1;
                    margin-bottom: 0.5rem;
                    background: linear-gradient(135deg, #0E1A2B 0%, #3B4252 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }

                .stat-label {
                    font-size: 0.875rem;
                    font-weight: 500;
                    color: #6B7280;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                @media (max-width: 768px) {
                    .stat-card {
                        padding: 1.5rem 1rem;
                    }

                    .stat-value {
                        font-size: 2rem;
                    }

                    .stat-icon {
                        width: 48px;
                        height: 48px;
                    }

                    .stat-icon svg {
                        width: 24px;
                        height: 24px;
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .stat-card {
                        animation: none;
                        opacity: 1;
                        transform: none;
                    }

                    .stat-card:hover {
                        transform: none;
                    }

                    .stat-card:hover .stat-icon {
                        transform: none;
                    }
                }
            `}</style>
        </div>
    );
}

/**
 * AnimatedStats Component
 * Displays animated statistics/KPIs with count-up animation
 * @param {Array} stats - Array of stat objects { value, label, icon, prefix, suffix, decimals }
 * @param {boolean} stagger - Enable staggered animation (default: true)
 * @param {number} duration - Animation duration in ms (default: 2000)
 */
export default function AnimatedStats({ stats = [], stagger = true, duration = 2000 }) {
    return (
        <div className="animated-stats-grid">
            {stats.map((stat, index) => (
                <StatCard
                    key={index}
                    stat={stat}
                    index={index}
                    stagger={stagger}
                    duration={duration}
                />
            ))}

            <style jsx>{`
                .animated-stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 1.5rem;
                    width: 100%;
                }

                @media (max-width: 768px) {
                    .animated-stats-grid {
                        grid-template-columns: repeat(2, 1fr);
                        gap: 1rem;
                    }
                }
            `}</style>
        </div>
    );
}
