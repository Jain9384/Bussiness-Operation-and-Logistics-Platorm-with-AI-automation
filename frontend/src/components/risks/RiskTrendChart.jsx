import React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { TrendingUp, Activity, Clock } from 'lucide-react';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export const RiskTrendChart = ({ timelineData = [] }) => {

    // Map data to x and y
    const labels = timelineData.map(d => {
        const date = new Date(d.timestamp);
        return `${date.getHours()}:00`;
    });

    const scores = timelineData.map(d => Math.min(d.avg_score || 5, 10));

    const data = {
        labels,
        datasets: [
            {
                label: 'System Risk Score',
                data: scores,
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(198, 167, 94, 0.05)',
                borderWidth: 3,
                pointRadius: 0,
                pointHoverRadius: 8,
                pointHoverBackgroundColor: '#3B82F6',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 2,
                fill: true,
                tension: 0.4 // smooth curves
            }
        ]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: '#111',
                titleColor: '#3B82F6',
                titleFont: { family: 'Inter', weight: 'bold', size: 11 },
                bodyColor: '#fff',
                bodyFont: { family: 'Inter', weight: 'black', size: 14 },
                borderColor: '#333',
                borderWidth: 1,
                padding: 16,
                cornerRadius: 16,
                displayColors: false,
                callbacks: {
                    label: (context) => `SCORE: ${context.parsed.y.toFixed(1)}`
                }
            }
        },
        scales: {
            x: {
                grid: {
                    display: false,
                    drawBorder: false
                },
                ticks: {
                    color: '#333',
                    font: { family: 'Inter', weight: 'black', size: 9 },
                    maxTicksLimit: 8,
                    padding: 10
                }
            },
            y: {
                min: 0,
                max: 10,
                grid: {
                    color: '#1A1A1A',
                    drawBorder: false,
                },
                ticks: {
                    color: '#333',
                    font: { family: 'Inter', weight: 'black', size: 9 },
                    stepSize: 2,
                    padding: 10
                }
            }
        },
        interaction: {
            mode: 'nearest',
            axis: 'x',
            intersect: false
        }
    };

    return (
        <div className="bg-[#111111] border border-[#222222] rounded-[48px] p-10 h-full flex flex-col group relative overflow-hidden shadow-2xl">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 p-8 opacity-[0.02] text-[#3B82F6] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                <TrendingUp size={150} />
            </div>

            <div className="flex items-center justify-between mb-8 relative z-10 w-full">
                <div className="flex flex-col gap-1">
                    <h3 className="text-[10px] font-black text-[#555] uppercase tracking-[0.4em]">Historical Delta</h3>
                    <div className="text-[14px] font-black text-white uppercase tracking-widest tracking-tighter">24H Risk Trajectory</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#444] group-hover:text-[#3B82F6] transition-all">
                    <Activity size={18} />
                </div>
            </div>

            <div className="flex-1 min-h-[240px] w-full relative z-10">
                <Line data={data} options={options} />
            </div>

            <div className="mt-8 pt-8 border-t border-white/5 flex items-center justify-between relative z-10 w-full">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <Clock size={12} className="text-[#3B82F6]" />
                        <span className="text-[10px] font-black text-[#444] uppercase tracking-widest italic">Live Telemetry</span>
                    </div>
                </div>
                <div className="text-[10px] font-black text-[#222] uppercase tracking-[0.2em]">Validated Archive</div>
            </div>
        </div>
    );
};
