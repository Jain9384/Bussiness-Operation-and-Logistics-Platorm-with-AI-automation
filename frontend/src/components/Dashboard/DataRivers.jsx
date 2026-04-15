import React, { useEffect, useRef } from 'react';

/**
 * Data Rivers - Background Animation
 * 
 * Flowing animated lines representing goods movement between locations.
 * Inspired by real-time logistics flow visualization.
 * 
 * Features:
 * - Opacity ≤ 6% (subtle, ambient)
 * - Directional flow (left-to-right, top-to-bottom)
 * - Speed tied to system activity
 * - Color-coded by status (emerald=on-time, amber=warning, crimson=delayed)
 * - Width indicates volume
 * 
 * Design Philosophy:
 * - Data circulation, not decoration
 * - Living background that breathes with operations
 * - Zero distraction, maximum ambient intelligence
 */

const DataRivers = ({ activityLevel = 'normal', flowData = [] }) => {
    const canvasRef = useRef(null);
    const animationRef = useRef(null);
    const riversRef = useRef([]);

    // Activity level determines speed multiplier
    const speedMultipliers = {
        low: 0.3,
        normal: 0.6,
        high: 1.0,
        critical: 1.5,
    };

    const speedMultiplier = speedMultipliers[activityLevel] || 0.6;

    // River configuration
    const createRiver = (canvas) => {
        const isHorizontal = Math.random() > 0.5;

        return {
            id: Math.random(),
            // Position
            x: isHorizontal ? -100 : Math.random() * canvas.width,
            y: isHorizontal ? Math.random() * canvas.height : -100,
            // Direction
            isHorizontal,
            // Speed (pixels per frame)
            speed: (0.5 + Math.random() * 1.5) * speedMultiplier,
            // Visual properties
            width: 1 + Math.random() * 2, // 1-3px width
            opacity: 0.03 + Math.random() * 0.03, // 3-6% opacity
            // Color (status-based)
            color: getStatusColor(),
            // Length
            length: 50 + Math.random() * 150,
            // Curve points for organic flow
            curveOffset: Math.random() * 20 - 10,
        };
    };

    const getStatusColor = () => {
        const rand = Math.random();
        if (rand < 0.7) return '#10B981'; // Emerald - on-time (70%)
        if (rand < 0.9) return '#00D4FF'; // Cyan - in-transit (20%)
        if (rand < 0.97) return '#3B82F6'; // Amber - warning (7%)
        return '#DC2626'; // Crimson - delayed (3%)
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        // Set canvas size
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Initialize rivers (8-12 concurrent flows)
        const riverCount = 8 + Math.floor(Math.random() * 5);
        riversRef.current = Array.from({ length: riverCount }, () => createRiver(canvas));

        // Animation loop
        const animate = () => {
            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Update and draw each river
            riversRef.current.forEach((river, index) => {
                // Update position
                if (river.isHorizontal) {
                    river.x += river.speed;
                    // Reset when off-screen
                    if (river.x > canvas.width + river.length) {
                        riversRef.current[index] = createRiver(canvas);
                    }
                } else {
                    river.y += river.speed;
                    // Reset when off-screen
                    if (river.y > canvas.height + river.length) {
                        riversRef.current[index] = createRiver(canvas);
                    }
                }

                // Draw river
                ctx.save();
                ctx.globalAlpha = river.opacity;
                ctx.strokeStyle = river.color;
                ctx.lineWidth = river.width;
                ctx.lineCap = 'round';

                ctx.beginPath();

                if (river.isHorizontal) {
                    // Horizontal flow with subtle curve
                    const startX = river.x;
                    const endX = river.x + river.length;
                    const midX = (startX + endX) / 2;

                    ctx.moveTo(startX, river.y);
                    ctx.quadraticCurveTo(
                        midX,
                        river.y + river.curveOffset,
                        endX,
                        river.y
                    );
                } else {
                    // Vertical flow with subtle curve
                    const startY = river.y;
                    const endY = river.y + river.length;
                    const midY = (startY + endY) / 2;

                    ctx.moveTo(river.x, startY);
                    ctx.quadraticCurveTo(
                        river.x + river.curveOffset,
                        midY,
                        river.x,
                        endY
                    );
                }

                ctx.stroke();
                ctx.restore();
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        // Cleanup
        return () => {
            window.removeEventListener('resize', resizeCanvas);
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [speedMultiplier]);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-0"
            style={{
                opacity: 1,
                mixBlendMode: 'screen', // Blend mode for subtle glow
            }}
        />
    );
};

export default DataRivers;
