import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

const InventoryStatsCard = ({ title, value, percentage, icon, data }) => {
    const isPositive = percentage >= 0;

    return (
        <motion.div
            whileHover={{ translateY: -4 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-4 space-y-1 shadow-xl group relative overflow-hidden"
        >
            <div className="flex items-center justify-between relative z-10">
                <div className="w-10 h-10 rounded-full bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6] group-hover:bg-[#3B82F6] group-hover:text-black transition-all duration-300">
                    {icon}
                </div>
                {percentage !== 0 && (
                    <div className={`flex items-center gap-1 text-[10px] font-semibold ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                        {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {Math.abs(percentage)}%
                    </div>
                )}
            </div>

            <div className="relative z-10">
                <div className="text-[12px] font-medium text-[#A0A0A0] mb-1">{title}</div>
                <div className="text-[24px] font-semibold text-white tracking-tight">
                    {value}
                </div>
            </div>

            <div className="h-12 w-full absolute bottom-0 left-0 opacity-40">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="grad-gold" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#3B82F6"
                            strokeWidth={2}
                            fill="url(#grad-gold)"
                            fillOpacity={1}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </motion.div>
    );
};

export default InventoryStatsCard;
