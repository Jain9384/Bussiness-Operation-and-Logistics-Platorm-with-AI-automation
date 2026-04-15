import React from 'react';
import { motion } from 'framer-motion';

export const Skeleton = ({ className, width, height, borderRadius = '0.75rem' }) => (
    <div
        className={`bg-white/[0.03] overflow-hidden relative ${className}`}
        style={{ width, height, borderRadius }}
    >
        <motion.div
            animate={{ left: ['-100%', '100%'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/[0.03] to-transparent"
        />
    </div>
);

export const CardSkeleton = () => (
    <div className="bg-[#121212] border border-white/[0.05] rounded-[24px] p-[24px] shadow-2xl space-y-6">
        <div className="flex items-center gap-4">
            <Skeleton width="48px" height="48px" borderRadius="0.75rem" />
            <div className="space-y-2">
                <Skeleton width="80px" height="12px" />
                <Skeleton width="120px" height="24px" />
            </div>
        </div>
        <Skeleton width="100%" height="40px" />
    </div>
);

export const ChartSkeleton = ({ height = '280px' }) => (
    <div className="bg-[#121212] border border-white/[0.05] rounded-[24px] p-[28px] shadow-2xl">
        <div className="flex justify-between items-center mb-8">
            <div className="space-y-2">
                <Skeleton width="150px" height="20px" />
                <Skeleton width="100px" height="12px" />
            </div>
            <Skeleton width="60px" height="40px" />
        </div>
        <Skeleton width="100%" height={height} />
    </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
    <div className="space-y-4">
        {[...Array(rows)].map((_, i) => (
            <div key={i} className="flex gap-4 py-3 border-b border-white/[0.03]">
                <Skeleton width="40px" height="40px" borderRadius="0.5rem" />
                <div className="flex-1 space-y-2">
                    <Skeleton width="40%" height="14px" />
                    <Skeleton width="20%" height="10px" />
                </div>
                <Skeleton width="80px" height="20px" />
            </div>
        ))}
    </div>
);
