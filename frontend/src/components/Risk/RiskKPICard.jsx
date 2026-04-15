import React from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const RiskKPICard = ({ icon: Icon, title, value, trend, data }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#121212] border border-[#222] rounded-[32px] p-4 flex flex-col justify-between group hover:border-[#3B82F6]/30 transition-all duration-500"
        >
            <div className="flex items-start justify-between mb-2">
                <div className="w-10 h-10 rounded-2xl bg-[#0B0B0B] border border-[#222] flex items-center justify-center text-[#3B82F6] group-hover:scale-110 transition-transform duration-500">
                    <Icon size={20} />
                </div>
                <div className="flex flex-col items-end">
                    <span className={`text-[12px] font-bold ${trend.startsWith('+') ? 'text-red-500' : trend === '0%' ? 'text-gray-500' : 'text-green-500'}`}>
                        {trend}
                    </span>
                    <div className="w-24 h-8 mt-2 opacity-50 group-hover:opacity-100 transition-opacity">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#3B82F6"
                                    strokeWidth={2}
                                    dot={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div>
                <p className="text-[11px] font-black text-[#666] uppercase tracking-[0.2em] mb-0.5">{title}</p>
                <h2 className="text-[26px] font-black text-white">{value}</h2>
            </div>
        </motion.div>
    );
};

export default RiskKPICard;
