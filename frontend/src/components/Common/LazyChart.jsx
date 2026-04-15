import React, { useState, useEffect, Suspense } from 'react';
import { ChartSkeleton } from './Skeleton';

// Factory to create lazy-loaded charts with intersection observation
export const LazyChart = ({ importFunc, fallback = <ChartSkeleton />, height = '280px', rootMargin = '200px', ...props }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [Component, setComponent] = useState(null);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setIsVisible(true);
                observer.disconnect();
            }
        }, { rootMargin });

        const placeholder = document.getElementById(`chart-placeholder-${props.id || Math.random().toString(36).substr(2, 9)}`);
        if (placeholder) {
            observer.observe(placeholder);
        }

        return () => observer.disconnect();
    }, [rootMargin, props.id]);

    useEffect(() => {
        if (isVisible && !Component) {
            importFunc().then(module => {
                // Handle both default exports and named exports (if passed directly)
                setComponent(() => module.default || module);
            });
        }
    }, [isVisible, importFunc, Component]);

    const placeholderId = `chart-placeholder-${props.id || Math.random().toString(36).substr(2, 9)}`;

    if (!isVisible || !Component) {
        return <div id={placeholderId} style={{ height, width: '100%' }}>{fallback}</div>;
    }

    return (
        <Suspense fallback={fallback}>
            <Component {...props} />
        </Suspense>
    );
};
