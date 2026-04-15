import React, { useState, useEffect } from 'react';
import { Warehouse, Truck, Building2, MapPin, CheckCircle, Clock } from 'lucide-react';

export default function LogisticsFlowMap({ status = 'in-transit', progress = 60 }) {
    const [animationProgress, setAnimationProgress] = useState(0);

    useEffect(() => {
        setAnimationProgress(progress);
    }, [progress]);

    return (
        <div className="logistics-flow-map">
            <div className="map-container">
                {/* SVG Map */}
                <svg
                    viewBox="0 0 800 300"
                    className="flow-svg"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    {/* Defs for gradients and animations */}
                    <defs>
                        <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#3B82F6" />
                            <stop offset="100%" stopColor="#C46A2B" />
                        </linearGradient>

                        <linearGradient id="glowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                            <stop offset="50%" stopColor="#C46A2B" stopOpacity="0.5" />
                            <stop offset="100%" stopColor="#C46A2B" stopOpacity="0.3" />
                        </linearGradient>
                    </defs>

                    {/* Background Path (gray) */}
                    <path
                        d="M 100 150 Q 250 100, 400 150 T 700 150"
                        fill="none"
                        stroke="#E5E7EB"
                        strokeWidth="4"
                        strokeLinecap="round"
                    />

                    {/* Animated Progress Path */}
                    <path
                        d="M 100 150 Q 250 100, 400 150 T 700 150"
                        fill="none"
                        stroke="url(#pathGradient)"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray="1000"
                        strokeDashoffset={1000 - (animationProgress * 10)}
                        className="progress-path"
                    />

                    {/* Glow Effect on Path */}
                    <path
                        d="M 100 150 Q 250 100, 400 150 T 700 150"
                        fill="none"
                        stroke="url(#glowGradient)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray="1000"
                        strokeDashoffset={1000 - (animationProgress * 10)}
                        opacity="0.3"
                        className="glow-path"
                    />

                    {/* Animated Delivery Dots */}
                    <circle className="delivery-dot delivery-dot-1" r="4" fill="#3B82F6">
                        <animateMotion
                            dur="8s"
                            repeatCount="indefinite"
                            path="M 100 150 Q 250 100, 400 150 T 700 150"
                        />
                    </circle>
                    <circle className="delivery-dot delivery-dot-2" r="4" fill="#C46A2B">
                        <animateMotion
                            dur="8s"
                            repeatCount="indefinite"
                            begin="2s"
                            path="M 100 150 Q 250 100, 400 150 T 700 150"
                        />
                    </circle>
                    <circle className="delivery-dot delivery-dot-3" r="4" fill="#10B981">
                        <animateMotion
                            dur="8s"
                            repeatCount="indefinite"
                            begin="4s"
                            path="M 100 150 Q 250 100, 400 150 T 700 150"
                        />
                    </circle>
                </svg>

                {/* Location Markers */}
                <div className="location-markers">
                    {/* Warehouse */}
                    <div className="marker warehouse completed" style={{ left: '10%' }}>
                        <div className="marker-icon">
                            <Warehouse className="w-6 h-6" />
                        </div>
                        <div className="marker-pulse completed" />
                        <div className="marker-label">
                            <div className="label-title">Warehouse</div>
                            <div className="label-status">
                                <CheckCircle className="w-3 h-3" />
                                <span>Dispatched</span>
                            </div>
                        </div>
                    </div>

                    {/* Transit Point 1 */}
                    <div className="marker transit completed" style={{ left: '35%' }}>
                        <div className="marker-icon">
                            <MapPin className="w-6 h-6" />
                        </div>
                        <div className="marker-pulse completed" />
                        <div className="marker-label">
                            <div className="label-title">Hub 1</div>
                            <div className="label-status">
                                <CheckCircle className="w-3 h-3" />
                                <span>Passed</span>
                            </div>
                        </div>
                    </div>

                    {/* Current Location - Truck */}
                    <div
                        className="marker truck current"
                        style={{ left: `${Math.min(progress, 95)}%` }}
                    >
                        <div className="marker-icon truck-icon">
                            <Truck className="w-7 h-7" />
                        </div>
                        <div className="marker-pulse current" />
                        <div className="marker-label current">
                            <div className="label-title">In Transit</div>
                            <div className="label-status">
                                <Clock className="w-3 h-3" />
                                <span>ETA: 2 hours</span>
                            </div>
                        </div>
                    </div>

                    {/* Construction Site */}
                    <div className="marker site pending" style={{ left: '90%' }}>
                        <div className="marker-icon">
                            <Building2 className="w-6 h-6" />
                        </div>
                        <div className="marker-pulse pending" />
                        <div className="marker-label">
                            <div className="label-title">Site</div>
                            <div className="label-status pending">
                                <Clock className="w-3 h-3" />
                                <span>Awaiting</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Progress Info */}
                <div className="progress-info">
                    <div className="progress-bar-container">
                        <div className="progress-label">Delivery Progress</div>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <div className="progress-percentage">{progress}%</div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .logistics-flow-map {
                    width: 100%;
                    padding: 2rem;
                    background: linear-gradient(135deg, #0B1220 0%, #1a2332 100%);
                    border-radius: 1rem;
                    position: relative;
                    overflow: hidden;
                }

                .logistics-flow-map::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: 
                        radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
                        radial-gradient(circle at 80% 50%, rgba(196, 106, 43, 0.1) 0%, transparent 50%);
                    pointer-events: none;
                }

                .map-container {
                    position: relative;
                    width: 100%;
                    min-height: 400px;
                }

                .flow-svg {
                    width: 100%;
                    height: 300px;
                    position: absolute;
                    top: 50px;
                    left: 0;
                }

                .delivery-dot {
                    filter: drop-shadow(0 0 6px currentColor);
                    animation: dot-pulse 2s ease-in-out infinite;
                }

                .delivery-dot-1 {
                    animation-delay: 0s;
                }

                .delivery-dot-2 {
                    animation-delay: 0.6s;
                }

                .delivery-dot-3 {
                    animation-delay: 1.2s;
                }

                @keyframes dot-pulse {
                    0%, 100% {
                        opacity: 1;
                        transform: scale(1);
                    }
                    50% {
                        opacity: 0.7;
                        transform: scale(1.3);
                    }
                }

                .progress-path,
                .glow-path {
                    transition: stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .location-markers {
                    position: relative;
                    width: 100%;
                    height: 300px;
                    padding-top: 50px;
                }

                .marker {
                    position: absolute;
                    top: 50%;
                    transform: translate(-50%, -50%);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    z-index: 10;
                }

                .marker-icon {
                    width: 56px;
                    height: 56px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: white;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                    position: relative;
                    z-index: 2;
                    transition: all 0.3s ease;
                }

                .marker.completed .marker-icon {
                    background: #10B981;
                    color: white;
                }

                .marker.current .marker-icon {
                    background: #3B82F6;
                    color: white;
                }

                .marker.pending .marker-icon {
                    background: white;
                    color: #9CA3AF;
                }

                .truck-icon {
                    animation: truck-bounce 2s ease-in-out infinite;
                }

                @keyframes truck-bounce {
                    0%, 100% {
                        transform: translateY(0);
                    }
                    50% {
                        transform: translateY(-8px);
                    }
                }

                .marker-pulse {
                    position: absolute;
                    width: 56px;
                    height: 56px;
                    border-radius: 50%;
                    top: 0;
                    left: 50%;
                    transform: translateX(-50%);
                }

                .marker-pulse.completed {
                    background: #10B981;
                    animation: pulse-green 2s ease-out infinite;
                }

                .marker-pulse.current {
                    background: #3B82F6;
                    animation: pulse-blue 2s ease-out infinite;
                }

                @keyframes pulse-green {
                    0% {
                        transform: translateX(-50%) scale(1);
                        opacity: 0.5;
                    }
                    100% {
                        transform: translateX(-50%) scale(2.5);
                        opacity: 0;
                    }
                }

                @keyframes pulse-blue {
                    0% {
                        transform: translateX(-50%) scale(1);
                        opacity: 0.6;
                    }
                    100% {
                        transform: translateX(-50%) scale(2.5);
                        opacity: 0;
                    }
                }

                .marker-label {
                    margin-top: 1rem;
                    text-align: center;
                    background: rgba(255, 255, 255, 0.95);
                    padding: 0.5rem 0.75rem;
                    border-radius: 0.5rem;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                    min-width: 100px;
                }

                .marker-label.current {
                    background: #3B82F6;
                    color: white;
                }

                .label-title {
                    font-size: 0.875rem;
                    font-weight: 600;
                    margin-bottom: 0.25rem;
                }

                .label-status {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.25rem;
                    font-size: 0.75rem;
                    color: #6B7280;
                }

                .marker-label.current .label-status {
                    color: rgba(255, 255, 255, 0.9);
                }

                .label-status.pending {
                    color: #9CA3AF;
                }

                .progress-info {
                    position: absolute;
                    bottom: 2rem;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 80%;
                    max-width: 400px;
                }

                .progress-bar-container {
                    background: rgba(255, 255, 255, 0.1);
                    backdrop-filter: blur(10px);
                    padding: 1rem;
                    border-radius: 0.75rem;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                }

                .progress-label {
                    color: white;
                    font-size: 0.875rem;
                    font-weight: 600;
                    margin-bottom: 0.5rem;
                    text-align: center;
                }

                .progress-bar {
                    height: 8px;
                    background: rgba(255, 255, 255, 0.2);
                    border-radius: 4px;
                    overflow: hidden;
                    margin-bottom: 0.5rem;
                }

                .progress-fill {
                    height: 100%;
                    background: linear-gradient(90deg, #3B82F6 0%, #C46A2B 100%);
                    border-radius: 4px;
                    transition: width 1.5s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                }

                .progress-fill::after {
                    content: '';
                    position: absolute;
                    top: 0;
                    right: 0;
                    bottom: 0;
                    width: 40px;
                    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3));
                    animation: shimmer 2s infinite;
                }

                @keyframes shimmer {
                    0% {
                        transform: translateX(-100%);
                    }
                    100% {
                        transform: translateX(100%);
                    }
                }

                .progress-percentage {
                    color: white;
                    font-size: 1.25rem;
                    font-weight: 700;
                    text-align: center;
                }

                /* Responsive */
                @media (max-width: 768px) {
                    .logistics-flow-map {
                        padding: 1rem;
                    }

                    .marker-label {
                        font-size: 0.75rem;
                        padding: 0.375rem 0.5rem;
                        min-width: 80px;
                    }

                    .marker-icon {
                        width: 44px;
                        height: 44px;
                    }

                    .marker-icon svg {
                        width: 20px;
                        height: 20px;
                    }
                }

                /* Accessibility */
                @media (prefers-reduced-motion: reduce) {
                    .truck-icon,
                    .marker-pulse,
                    .progress-fill::after,
                    .delivery-dot {
                        animation: none;
                    }

                    .delivery-dot {
                        opacity: 0.5;
                    }

                    .progress-path,
                    .glow-path,
                    .progress-fill {
                        transition: none;
                    }
                }
            `}</style>
        </div>
    );
}
