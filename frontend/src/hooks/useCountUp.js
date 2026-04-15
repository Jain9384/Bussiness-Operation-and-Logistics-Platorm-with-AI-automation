import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook for animating number counters (KPIs, statistics)
 * @param {number} end - Target number to count up to
 * @param {Object} options - Configuration options
 * @param {number} options.duration - Animation duration in ms (default: 2000)
 * @param {number} options.start - Starting number (default: 0)
 * @param {number} options.decimals - Number of decimal places (default: 0)
 * @param {string} options.suffix - Suffix to append (e.g., '+', '%')
 * @param {string} options.prefix - Prefix to prepend (e.g., '₹', '$')
 * @param {boolean} options.useIntersectionObserver - Trigger on scroll (default: true)
 * @param {number} options.threshold - Intersection threshold (default: 0.3)
 * @returns {Object} { count, ref } - Current count value and ref for element
 */
export const useCountUp = (end, options = {}) => {
    const {
        duration = 2000,
        start = 0,
        decimals = 0,
        suffix = '',
        prefix = '',
        useIntersectionObserver = true,
        threshold = 0.3,
    } = options;

    const [count, setCount] = useState(start);
    const [hasStarted, setHasStarted] = useState(false);
    const elementRef = useRef(null);
    const frameRef = useRef(null);
    const startTimeRef = useRef(null);

    useEffect(() => {
        // Check if user prefers reduced motion
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
            setCount(end);
            return;
        }

        const element = elementRef.current;
        if (!element) return;

        const startAnimation = () => {
            if (hasStarted) return;
            setHasStarted(true);

            const animate = (currentTime) => {
                if (!startTimeRef.current) {
                    startTimeRef.current = currentTime;
                }

                const elapsed = currentTime - startTimeRef.current;
                const progress = Math.min(elapsed / duration, 1);

                // Easing function: ease-out cubic
                const easeOutCubic = 1 - Math.pow(1 - progress, 3);
                const currentCount = start + (end - start) * easeOutCubic;

                setCount(currentCount);

                if (progress < 1) {
                    frameRef.current = requestAnimationFrame(animate);
                } else {
                    setCount(end);
                }
            };

            frameRef.current = requestAnimationFrame(animate);
        };

        if (useIntersectionObserver) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            startAnimation();
                            observer.unobserve(element);
                        }
                    });
                },
                { threshold }
            );

            observer.observe(element);

            return () => {
                if (frameRef.current) {
                    cancelAnimationFrame(frameRef.current);
                }
                observer.unobserve(element);
            };
        } else {
            startAnimation();
            return () => {
                if (frameRef.current) {
                    cancelAnimationFrame(frameRef.current);
                }
            };
        }
    }, [end, duration, start, threshold, useIntersectionObserver, hasStarted]);

    const formattedCount = prefix + count.toFixed(decimals) + suffix;

    return { count: formattedCount, ref: elementRef };
};

export default useCountUp;
