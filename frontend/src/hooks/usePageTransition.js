import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Custom hook for managing page-level transitions
 * @param {Object} options - Configuration options
 * @param {number} options.duration - Transition duration in ms (default: 300)
 * @param {string} options.type - Transition type: 'fade' | 'slide' | 'fade-slide' (default: 'fade-slide')
 * @returns {Object} { isTransitioning, transitionClass }
 */
export const usePageTransition = (options = {}) => {
    const {
        duration = 300,
        type = 'fade-slide',
    } = options;

    const location = useLocation();
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [transitionClass, setTransitionClass] = useState('page-enter');

    useEffect(() => {
        // Check if user prefers reduced motion
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
            setTransitionClass('');
            return;
        }

        // Start exit transition
        setIsTransitioning(true);
        setTransitionClass('page-exit');

        const exitTimer = setTimeout(() => {
            // Start enter transition
            setTransitionClass('page-enter');
        }, duration / 2);

        const enterTimer = setTimeout(() => {
            setTransitionClass('page-enter-active');
        }, duration / 2 + 50);

        const completeTimer = setTimeout(() => {
            setIsTransitioning(false);
            setTransitionClass('');
        }, duration);

        return () => {
            clearTimeout(exitTimer);
            clearTimeout(enterTimer);
            clearTimeout(completeTimer);
        };
    }, [location.pathname, duration]);

    return {
        isTransitioning,
        transitionClass: `page-transition-${type} ${transitionClass}`,
    };
};

export default usePageTransition;
