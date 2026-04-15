import React from 'react';
import { AlertTriangle, TrendingUp, Package, AlertOctagon } from 'lucide-react';

const HighDemandTable = ({ products, loading }) => {
    if (loading) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">High Demand Alerts</h3>
                <div className="animate-pulse space-y-4">
                    <div className="h-10 bg-gray-100 rounded w-full"></div>
                    <div className="h-10 bg-gray-100 rounded w-full"></div>
                    <div className="h-10 bg-gray-100 rounded w-full"></div>
                </div>
            </div>
        );
    }

    if (!products || products.length === 0) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">High Demand Alerts</h3>
                <div className="flex flex-col items-center justify-center h-48 text-gray-500">
                    <Package className="w-10 h-10 mb-2 text-gray-300" />
                    <p>No high-demand alerts at this time.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        High Demand Products
                    </h3>
                    <p className="text-sm text-gray-500">Products predicted to sell out based on current velocity</p>
                </div>
                <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                    {products.length} Alerts
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Predicted Demand (Daily)</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Urgency</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {products.map((product) => {
                            const isCritical = product.urgency === 'critical';
                            return (
                                <tr key={product.product_id} className={isCritical ? 'bg-red-50' : ''}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-md flex items-center justify-center text-lg">
                                                📦
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{product.product_name}</div>
                                                <div className="text-xs text-gray-500">{product.sku}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{product.current_stock}</div>
                                        <div className="text-xs text-gray-500">units available</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center text-sm text-gray-900">
                                            <TrendingUp className="w-4 h-4 text-indigo-500 mr-1" />
                                            {product.predicted_daily_demand.toFixed(1)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-col">
                                            <span className="text-sm text-gray-900 font-medium">
                                                {product.days_until_stockout < 1
                                                    ? '< 1 Day'
                                                    : `~ ${Math.ceil(product.days_until_stockout)} Days`}
                                            </span>
                                            <span className="text-xs text-gray-500">until stockout</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {isCritical ? (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                <AlertOctagon className="w-3 h-3 mr-1" />
                                                Critical
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                                                <AlertTriangle className="w-3 h-3 mr-1" />
                                                High
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {products.length > 5 && (
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                    <button className="text-sm text-indigo-600 font-medium hover:text-indigo-900">
                        View all alerts
                    </button>
                </div>
            )}
        </div>
    );
};

export default HighDemandTable;
