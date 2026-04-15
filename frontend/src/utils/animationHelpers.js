/**
 * Animation utility functions for performance optimization
 */

/**
 * Wrapper for requestIdleCallback with fallback
 * @param {Function} callback - Function to execute during idle time
 * @param {Object} options - Options for requestIdleCallback
 */
export const requestIdleCallback = (callback, options = {}) => {
    if ('requestIdleCallback' in window) {
        return window.requestIdleCallback(callback, options);
    }
    // Fallback for browsers that don't support requestIdleCallback
    return setTimeout(() => {
        callback({
            didTimeout: false,
            timeRemaining: () => 50,
        });
    }, 1);
};

/**
 * Cancel idle callback with fallback
 * @param {number} id - ID returned from requestIdleCallback
 */
export const cancelIdleCallback = (id) => {
    if ('cancelIdleCallback' in window) {
        window.cancelIdleCallback(id);
    } else {
        clearTimeout(id);
    }
};

/**
 * Throttle function using requestAnimationFrame
 * @param {Function} callback - Function to throttle
 * @returns {Function} Throttled function
 */
export const rafThrottle = (callback) => {
    let rafId = null;
    let lastArgs = null;

    const throttled = (...args) => {
        lastArgs = args;
        if (rafId === null) {
            rafId = requestAnimationFrame(() => {
                callback(...lastArgs);
                rafId = null;
            });
        }
    };

    throttled.cancel = () => {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    };

    return throttled;
};

/**
 * Manage will-change property for GPU acceleration
 * @param {HTMLElement} element - Element to optimize
 * @param {string} properties - CSS properties to optimize (e.g., 'transform, opacity')
 */
export const enableWillChange = (element, properties = 'transform, opacity') => {
    if (!element) return;
    element.style.willChange = properties;
};

/**
 * Remove will-change property after animation
 * @param {HTMLElement} element - Element to cleanup
 */
export const disableWillChange = (element) => {
    if (!element) return;
    element.style.willChange = 'auto';
};

/**
 * Apply GPU acceleration hints
 * @param {HTMLElement} element - Element to accelerate
 */
export const enableGPUAcceleration = (element) => {
    if (!element) return;
    element.style.transform = 'translateZ(0)';
    element.style.backfaceVisibility = 'hidden';
};

/**
 * Check if user prefers reduced motion
 * @returns {boolean} True if reduced motion is preferred
 */
export const prefersReducedMotion = () => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Pooled Intersection Observer for better performance
 */
class IntersectionObserverPool {
    constructor() {
        this.observers = new Map();
    }

    observe(element, callback, options = {}) {
        const key = JSON.stringify(options);

        if (!this.observers.has(key)) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    const cb = this.callbacks.get(entry.target);
                    if (cb) cb(entry);
                });
            }, options);

            this.observers.set(key, observer);
            this.callbacks = this.callbacks || new Map();
        }

        const observer = this.observers.get(key);
        this.callbacks.set(element, callback);
        observer.observe(element);

        return () => {
            observer.unobserve(element);
            this.callbacks.delete(element);
        };
    }
}

export const observerPool = new IntersectionObserverPool();

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
export const debounce = (func, wait = 100) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

/**
 * Stagger animation delays for multiple elements
 * @param {number} count - Number of elements
 * @param {number} baseDelay - Base delay in ms
 * @param {number} increment - Delay increment per element in ms
 * @returns {Array<number>} Array of delays
 */
export const generateStaggerDelays = (count, baseDelay = 0, increment = 100) => {
    return Array.from({ length: count }, (_, i) => baseDelay + (i * increment));
};

/**
 * Easing functions
 */
export const easings = {
    linear: (t) => t,
    easeInQuad: (t) => t * t,
    easeOutQuad: (t) => t * (2 - t),
    easeInOutQuad: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
    easeInCubic: (t) => t * t * t,
    easeOutCubic: (t) => (--t) * t * t + 1,
    easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1),
    easeInQuart: (t) => t * t * t * t,
    easeOutQuart: (t) => 1 - (--t) * t * t * t,
    easeInOutQuart: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - 8 * (--t) * t * t * t),
};

export default {
    requestIdleCallback,
    cancelIdleCallback,
    rafThrottle,
    enableWillChange,
    disableWillChange,
    enableGPUAcceleration,
    prefersReducedMotion,
    observerPool,
    debounce,
    generateStaggerDelays,
    easings,
};
