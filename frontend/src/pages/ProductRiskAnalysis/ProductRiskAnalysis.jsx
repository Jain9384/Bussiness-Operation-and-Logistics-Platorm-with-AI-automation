import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import productRiskService from '../../services/productRiskService';
import ProductRiskCard from '../../components/ProductRisk/ProductRiskCard';
import {
    Shield, ShieldAlert, AlertTriangle, TrendingUp,
    Search, Filter, LayoutGrid, List, RefreshCw,
    ArrowUpRight, ArrowDownRight, Activity, Zap,
    ChevronLeft, ChevronRight, MoreHorizontal, Sparkles,
    Box, Database, Terminal
} from 'lucide-react';

export default function ProductRiskAnalysis() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [assessments, setAssessments] = useState([]);
    const [summary, setSummary] = useState(null);
    const [filters, setFilters] = useState({
        risk_level: '',
        category: '',
        sort: 'overall_risk_score',
        order: 'desc',
        page: 1,
        limit: 20
    });
    const [pagination, setPagination] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState('grid');

    useEffect(() => {
        fetchData();
    }, [filters]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const assessmentData = await productRiskService.getAllProductRisks(filters);
            setAssessments(assessmentData.data || []);
            setPagination(assessmentData.pagination);

            const summaryData = await productRiskService.getRiskSummary();
            setSummary(summaryData.data);
        } catch (error) {
            console.error('Error fetching risk data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value,
            page: 1
        }));
    };

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleRefresh = async (productId) => {
        try {
            await productRiskService.assessProductRisk(productId);
            fetchData();
        } catch (error) {
            console.error('Error refreshing risk assessment:', error);
        }
    };

    const handleAssessAll = async () => {
        try {
            await productRiskService.assessAllProducts();
            fetchData();
        } catch (error) {
            console.error('Error starting bulk assessment:', error);
        }
    };

    const handlePageChange = (newPage) => {
        setFilters(prev => ({ ...prev, page: newPage }));
    };

    const filteredAssessments = assessments.filter(assessment => {
        if (!searchTerm) return true;
        const product = assessment.product;
        return (
            product.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.sku.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    if (loading && assessments.length === 0) {
        return (
            <div className="min-h-screen bg-[#0B0B0B] flex flex-col items-center justify-center gap-6">
                <div className="relative">
                    <div className="w-20 h-20 rounded-3xl border-2 border-[#3B82F6]/20 animate-spin transition-all duration-[3000ms]" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Shield className="text-[#3B82F6] animate-pulse" size={32} />
                    </div>
                </div>
                <div className="flex flex-col items-center gap-2">
                    <p className="text-[11px] font-black text-white uppercase tracking-[0.4em]">Calibrating Matrix</p>
                    <p className="text-[10px] font-black text-[#444] uppercase tracking-[0.2em]">Analyzing Product Threat Vectors...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#3B82F6]/30 pb-20">
            <div className="max-w-[1600px] mx-auto px-10 pt-16">

                {/* ── Enterprise Header ── */}
                <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center shadow-xl">
                                <ShieldAlert size={24} className="text-[#3B82F6]" />
                            </div>
                            <div className="h-px w-12 bg-[#222222]" />
                            <span className="text-[10px] font-black text-[#444] uppercase tracking-[0.4em]">Granular Risk Intelligence</span>
                        </div>
                        <h1 className="text-[42px] font-black text-white leading-tight tracking-tighter">Asset Vulnerability</h1>
                        <p className="text-[14px] font-medium text-[#666] max-w-xl leading-relaxed italic">AI-powered multi-dimensional risk assessment protocols for comprehensive asset inventory protection.</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={fetchData}
                            className="h-14 px-8 rounded-2xl bg-[#111111] border border-[#222222] text-[#3B82F6] flex items-center gap-4 font-black text-[11px] uppercase tracking-[0.3em] hover:border-[#3B82F6]/40 hover:bg-[#3B82F6]/5 transition-all shadow-xl active:scale-95"
                        >
                            <RefreshCw size={18} />
                            Force Refresh
                        </button>
                        <button
                            onClick={handleAssessAll}
                            className="h-14 px-8 rounded-2xl bg-[#3B82F6] text-[#0B0B0B] flex items-center gap-4 font-black text-[11px] uppercase tracking-[0.3em] hover:shadow-[0_10px_30px_rgba(59,130,246,0.3)] hover:-translate-y-1 transition-all active:scale-95"
                        >
                            <Zap size={18} />
                            Initiate Global Assessment
                        </button>
                    </div>
                </header>

                {/* ── Summary KPIs ── */}
                {summary && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                        {[
                            { label: 'Asset Universe', val: summary.total_products, trend: null, icon: Box, color: '#3B82F6' },
                            { label: 'Critical Threshold', val: summary.risk_distribution.critical, trend: `${((summary.risk_distribution.critical / summary.total_products) * 100).toFixed(1)}%`, icon: ShieldAlert, color: '#EF4444' },
                            { label: 'High Exposure', val: summary.risk_distribution.high, trend: `${((summary.risk_distribution.high / summary.total_products) * 100).toFixed(1)}%`, icon: AlertTriangle, color: '#3B82F6' },
                            { label: 'Global Risk Index', val: summary.average_scores.overall, trend: 'Avg Score', icon: TrendingUp, color: '#60A5FA' }
                        ].map((stat, i) => (
                            <div key={i} className="bg-[#111111] border border-[#222222] rounded-[32px] p-8 relative overflow-hidden group hover:border-[#3B82F6]/40 transition-all shadow-2xl">
                                <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform duration-700">
                                    <stat.icon size={140} style={{ color: stat.color }} />
                                </div>
                                <div className="flex items-start justify-between mb-8 relative z-10">
                                    <div className="w-12 h-12 rounded-2xl bg-[#0B0B0B] border border-[#222222] flex items-center justify-center shadow-inner">
                                        <stat.icon size={24} style={{ color: stat.color }} />
                                    </div>
                                    {stat.trend && (
                                        <div className="text-[11px] font-black text-[#444] uppercase tracking-widest">{stat.trend}</div>
                                    )}
                                </div>
                                <div className="relative z-10">
                                    <div className="text-[11px] font-black text-[#444] uppercase tracking-[0.3em] mb-2">{stat.label}</div>
                                    <div className="text-[34px] font-black text-white tracking-tighter group-hover:text-[#3B82F6] transition-colors">{stat.val}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── Intelligence Filter Bar ── */}
                <div className="bg-[#111111] border border-[#222222] rounded-[32px] p-4 flex flex-col lg:flex-row items-center gap-4 mb-10 shadow-2xl">
                    <div className="flex-1 flex items-center gap-4 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 py-4 shadow-inner group w-full lg:w-auto">
                        <Search size={18} className="text-[#333] group-focus-within:text-[#3B82F6] transition-colors" />
                        <input
                            type="text"
                            placeholder="SEARCH BY ASSET DESIGNATOR OR SKU..."
                            value={searchTerm}
                            onChange={handleSearch}
                            className="bg-transparent text-[11px] font-black text-white uppercase tracking-widest outline-none w-full placeholder:text-[#222]"
                        />
                    </div>

                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <div className="flex items-center gap-3 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 py-4 shadow-inner">
                            <Filter size={16} className="text-[#3B82F6]" />
                            <select
                                value={filters.risk_level}
                                onChange={(e) => handleFilterChange('risk_level', e.target.value)}
                                className="bg-transparent text-[11px] font-black text-white uppercase tracking-widest outline-none border-none cursor-pointer"
                            >
                                <option value="">Global Levels</option>
                                <option value="critical">Critical Path</option>
                                <option value="high">High Velocity</option>
                                <option value="medium">Medium Variance</option>
                                <option value="low">Nominal State</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-3 bg-[#0B0B0B] border border-[#222222] rounded-2xl px-6 py-4 shadow-inner">
                            <Activity size={16} className="text-[#3B82F6]" />
                            <select
                                value={filters.sort}
                                onChange={(e) => handleFilterChange('sort', e.target.value)}
                                className="bg-transparent text-[11px] font-black text-white uppercase tracking-widest outline-none border-none cursor-pointer"
                            >
                                <option value="overall_risk_score">Global Score</option>
                                <option value="stock_risk_score">Stock Vector</option>
                                <option value="order_risk_score">Logistics Vector</option>
                                <option value="delivery_risk_score">Temporal Vector</option>
                                <option value="revenue_risk_score">Fiscal Vector</option>
                            </select>
                        </div>

                        <div className="flex items-center bg-[#0B0B0B] rounded-2xl p-1 border border-[#222222]">
                            <button
                                className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-xl' : 'text-[#333] hover:text-[#A0A0A0]'}`}
                                onClick={() => setViewMode('grid')}
                            >
                                <LayoutGrid size={18} />
                            </button>
                            <button
                                className={`p-3 rounded-xl transition-all ${viewMode === 'table' ? 'bg-[#3B82F6] text-[#0B0B0B] shadow-xl' : 'text-[#333] hover:text-[#A0A0A0]'}`}
                                onClick={() => setViewMode('table')}
                            >
                                <List size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── Intelligence Grid ── */}
                {!loading && viewMode === 'grid' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {filteredAssessments.map(assessment => (
                            <ProductRiskCard
                                key={assessment.id}
                                assessment={assessment}
                                onRefresh={handleRefresh}
                            />
                        ))}
                    </div>
                )}

                {/* ── Empty State ── */}
                {!loading && filteredAssessments.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-32 bg-[#111111] border border-[#222222] border-dashed rounded-[48px] gap-8">
                        <div className="w-24 h-24 rounded-[32px] bg-[#0B0B0B] border border-[#222222] flex items-center justify-center text-[#222]">
                            <Database size={48} />
                        </div>
                        <div className="text-center space-y-2">
                            <h3 className="text-[18px] font-black text-white uppercase tracking-widest">No Vectors Found</h3>
                            <p className="text-[13px] font-medium text-[#444] italic">Adjust your filters or initiate a global assessment sequence.</p>
                        </div>
                        <button
                            onClick={handleAssessAll}
                            className="bg-[#3B82F6] text-[#0B0B0B] text-[11px] font-black uppercase tracking-widest px-10 py-5 rounded-2xl shadow-2xl hover:-translate-y-1 transition-all"
                        >
                            Initiate Global Sequence
                        </button>
                    </div>
                )}

                {/* ── Pagination ── */}
                {pagination && pagination.pages > 1 && (
                    <div className="mt-16 flex items-center justify-center gap-8">
                        <button
                            className="w-14 h-14 rounded-2xl bg-[#111111] border border-[#222222] flex items-center justify-center text-[#3B82F6] hover:border-[#3B82F6]/40 transition-all disabled:opacity-20"
                            disabled={filters.page === 1}
                            onClick={() => handlePageChange(filters.page - 1)}
                        >
                            <ChevronLeft size={24} />
                        </button>

                        <div className="px-8 py-4 bg-[#111111] border border-[#222222] rounded-2xl">
                            <span className="text-[12px] font-black text-white uppercase tracking-[0.4em]">
                                Page <span className="text-[#3B82F6]">{filters.page}</span> / {pagination.pages}
                            </span>
                        </div>

                        <button
                            className="w-14 h-14 rounded-2xl bg-[#111111] border border-[#222222] flex items-center justify-center text-[#3B82F6] hover:border-[#3B82F6]/40 transition-all disabled:opacity-20"
                            disabled={filters.page === pagination.pages}
                            onClick={() => handlePageChange(filters.page + 1)}
                        >
                            <ChevronRight size={24} />
                        </button>
                    </div>
                )}
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #222; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
            `}</style>
        </div>
    );
}
