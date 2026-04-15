import React, { useState, useEffect } from 'react';

/**
 * Count-up animation hook for statistics
 * @param {number} end - Target number
 * @param {number} duration - Animation duration in ms
 * @param {number} start - Starting number (default: 0)
 */
export function useCountUp(end, duration = 2000, start = 0) {
    const [count, setCount] = useState(start);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (!isVisible) return;

        let startTime;
        let animationFrame;

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);

            // Easing function for smooth animation
            const easeOutQuart = 1 - Math.pow(1 - percentage, 4);
            const current = start + (end - start) * easeOutQuart;

            setCount(Math.floor(current));

            if (percentage < 1) {
                animationFrame = requestAnimationFrame(animate);
            } else {
                setCount(end);
            }
        };

        animationFrame = requestAnimationFrame(animate);

        return () => {
            if (animationFrame) {
                cancelAnimationFrame(animationFrame);
            }
        };
    }, [end, duration, start, isVisible]);

    return [count, setIsVisible];
}

/**
 * Intersection Observer hook to trigger animations when element is visible
 * @param {Object} options - Intersection Observer options
 */
export function useInView(options = {}) {
    const [ref, setRef] = useState(null);
    const [isInView, setIsInView] = useState(false);

    useEffect(() => {
        if (!ref) return;

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setIsInView(true);
                observer.disconnect();
            }
        }, {
            threshold: 0.1,
            ...options
        });

        observer.observe(ref);

        return () => observer.disconnect();
    }, [ref, options]);

    return [setRef, isInView];
}

/**
 * Page transition hook
 */
export function usePageTransition() {
    const [isTransitioning, setIsTransitioning] = useState(true);

    useEffect(() => {
        // Fade in on mount
        const timer = setTimeout(() => {
            setIsTransitioning(false);
        }, 100);

        return () => clearTimeout(timer);
    }, []);

    return isTransitioning;
}
