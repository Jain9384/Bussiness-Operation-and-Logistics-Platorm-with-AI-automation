import { useEffect, useRef } from 'react';

/**
 * Custom hook for scroll-based animations using Intersection Observer
 * @param {Object} options - Configuration options
 * @param {string} options.animation - Animation class to apply (default: 'animate-fade-in-up')
 * @param {number} options.threshold - Intersection threshold 0-1 (default: 0.2)
 * @param {number} options.delay - Animation delay in ms (default: 0)
 * @param {boolean} options.once - Trigger animation only once (default: true)
 * @returns {Object} ref - Ref to attach to the element
 */
export const useScrollAnimation = (options = {}) => {
    const {
        animation = 'animate-fade-in-up',
        threshold = 0.2,
        delay = 0,
        once = true,
    } = options;

    const elementRef = useRef(null);
    const hasAnimated = useRef(false);

    useEffect(() => {
        const element = elementRef.current;
        if (!element) return;

        // Check if user prefers reduced motion
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
            element.style.opacity = '1';
            element.style.transform = 'none';
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        if (once && hasAnimated.current) return;

                        setTimeout(() => {
                            element.classList.add(animation);
                            element.classList.add('visible');
                            hasAnimated.current = true;
                        }, delay);

                        if (once) {
                            observer.unobserve(element);
                        }
                    } else if (!once) {
                        element.classList.remove(animation);
                        element.classList.remove('visible');
                    }
                });
            },
            {
                threshold,
                rootMargin: '0px 0px -50px 0px',
            }
        );

        observer.observe(element);

        return () => {
            if (element) {
                observer.unobserve(element);
            }
        };
    }, [animation, threshold, delay, once]);

    return elementRef;
};

/**
 * Hook for staggered animations on multiple elements
 * @param {number} count - Number of elements
 * @param {Object} options - Same as useScrollAnimation
 * @returns {Array} Array of refs
 */
export const useStaggeredAnimation = (count, options = {}) => {
    const refs = useRef([]);
    const { staggerDelay = 100, ...restOptions } = options;

    if (refs.current.length !== count) {
        refs.current = Array(count)
            .fill(null)
            .map(() => ({ current: null }));
    }

    useEffect(() => {
        refs.current.forEach((ref, index) => {
            const element = ref.current;
            if (!element) return;

            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (prefersReducedMotion) {
                element.style.opacity = '1';
                element.style.transform = 'none';
                return;
            }

            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            setTimeout(() => {
                                element.classList.add(restOptions.animation || 'animate-fade-in-up');
                                element.classList.add('visible');
                            }, index * staggerDelay);
                            observer.unobserve(element);
                        }
                    });
                },
                {
                    threshold: restOptions.threshold || 0.2,
                }
            );

            observer.observe(element);

            return () => {
                if (element) {
                    observer.unobserve(element);
                }
            };
        });
    }, [count, staggerDelay, restOptions]);

    return refs.current;
};

export default useScrollAnimation;
