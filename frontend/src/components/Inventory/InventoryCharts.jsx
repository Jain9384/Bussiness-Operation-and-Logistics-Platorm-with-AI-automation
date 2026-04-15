import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Layers, Activity } from 'lucide-react';

const GOLD_COLORS = ['#3B82F6', '#3B82F6', '#B8962D', '#8C6E1F'];

const InventoryCharts = ({ distributionData, movementData }) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Stock Distribution (Donut) */}
            <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-8 shadow-xl flex flex-col relative overflow-hidden">
                <div className="flex items-center justify-between mb-8 relative z-10 w-full">
                    <div className="flex flex-col gap-1">
                        <h3 className="text-[14px] font-semibold text-white">Stock Distribution</h3>
                        <p className="text-[12px] text-[#A0A0A0]">Allocation across categories</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                        <Layers size={20} />
                    </div>
                </div>

                <div className="flex-1 min-h-[300px] w-full relative z-10 flex flex-col items-center justify-center">
                    <div className="w-full h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={distributionData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {distributionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={GOLD_COLORS[index % GOLD_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1A1A1A',
                                        border: '1px solid rgba(255,255,255,0.05)',
                                        borderRadius: '12px',
                                        fontSize: '12px',
                                        color: '#fff'
                                    }}
                                    itemStyle={{ color: '#3B82F6' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="w-full grid grid-cols-2 gap-4 mt-4">
                        {distributionData.map((entry, index) => (
                            <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/[0.02] transition-all">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: GOLD_COLORS[index % GOLD_COLORS.length] }} />
                                    <span className="text-[12px] text-[#A0A0A0]">{entry.name}</span>
                                </div>
                                <span className="text-[12px] font-semibold text-white">{entry.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Inventory Movement (Bar) */}
            <div className="bg-[#1A1A1A] border border-white/[0.05] rounded-[18px] p-8 shadow-xl flex flex-col relative overflow-hidden">
                <div className="flex items-center justify-between mb-8 relative z-10 w-full">
                    <div className="flex flex-col gap-1">
                        <h3 className="text-[14px] font-semibold text-white">Inventory Movement</h3>
                        <p className="text-[12px] text-[#A0A0A0]">Stock velocity analysis (Last 6 months)</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                        <Activity size={20} />
                    </div>
                </div>

                <div className="flex-1 min-h-[300px] w-full relative z-10">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={movementData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#A0A0A0', fontSize: 10 }}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#A0A0A0', fontSize: 10 }}
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                                contentStyle={{
                                    backgroundColor: '#1A1A1A',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    borderRadius: '12px',
                                    fontSize: '12px'
                                }}
                            />
                            <Legend verticalAlign="top" height={36} iconType="circle" />
                            <Bar dataKey="in" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={12} name="Stock In" />
                            <Bar dataKey="out" fill="#1E40AF" radius={[4, 4, 0, 0]} barSize={12} name="Stock Out" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default InventoryCharts;
