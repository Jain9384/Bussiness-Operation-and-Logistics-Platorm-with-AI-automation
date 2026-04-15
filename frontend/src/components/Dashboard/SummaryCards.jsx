import React from 'react';
import { useNavigate } from 'react-router-dom';

const SummaryCards = ({ data }) => {
    const navigate = useNavigate();

    if (!data) return null;

    const cards = [
        {
            title: 'Orders Today',
            value: data.orders?.today || 0,
            subtitle: `${data.orders?.thisMonth || 0} this month`,
            color: 'blue',
            icon: '📦',
            onClick: () => navigate('/orders')
        },
        {
            title: 'Active Orders',
            value: data.orders?.active || 0,
            subtitle: 'In progress',
            color: 'yellow',
            icon: '🚚',
            onClick: () => navigate('/orders?status=active')
        },
        {
            title: 'Delivered Orders',
            value: data.orders?.delivered || 0,
            subtitle: 'Successfully completed',
            color: 'green',
            icon: '✅',
            onClick: () => navigate('/orders?status=delivered')
        },
        {
            title: 'Delayed Orders',
            value: data.orders?.delayed || 0,
            subtitle: 'Past estimated delivery',
            color: data.orders?.delayed > 0 ? 'red' : 'gray',
            icon: '⚠️',
            onClick: () => navigate('/orders?status=delayed')
        },
        {
            title: 'Active Risks',
            value: data.risks?.active || 0,
            subtitle: 'Requires attention',
            color: data.risks?.active > 0 ? 'orange' : 'gray',
            icon: '⚡',
            onClick: () => navigate('/risks')
        },
        {
            title: 'Unresolved Alerts',
            value: data.alerts?.unresolved || 0,
            subtitle: 'Pending action',
            color: data.alerts?.unresolved > 0 ? 'red' : 'gray',
            icon: '🔔',
            onClick: () => navigate('/alerts')
        },
        {
            title: 'System Status',
            value: 'Online',
            subtitle: 'All systems operational',
            color: 'green',
            icon: '🟢',
            onClick: null
        }
    ];

    const getColorClasses = (color) => {
        const colors = {
            blue: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
            yellow: 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100',
            green: 'bg-green-50 border-green-200 hover:bg-green-100',
            red: 'bg-red-50 border-red-200 hover:bg-red-100',
            purple: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
            orange: 'bg-orange-50 border-orange-200 hover:bg-orange-100',
            gray: 'bg-gray-50 border-gray-200 hover:bg-gray-100'
        };
        return colors[color] || colors.gray;
    };

    const getTextColor = (color) => {
        const colors = {
            blue: 'text-blue-600',
            yellow: 'text-yellow-600',
            green: 'text-green-600',
            red: 'text-red-600',
            purple: 'text-purple-600',
            orange: 'text-orange-600',
            gray: 'text-gray-600'
        };
        return colors[color] || colors.gray;
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {cards.map((card, index) => (
                <div
                    key={index}
                    onClick={card.onClick}
                    className={`
            ${getColorClasses(card.color)}
            border-2 rounded-lg p-4 transition-all duration-200
            ${card.onClick ? 'cursor-pointer transform hover:scale-105' : ''}
          `}
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{card.icon}</span>
                        <h3 className="text-sm font-medium text-gray-600">{card.title}</h3>
                    </div>
                    <div className={`text-3xl font-bold ${getTextColor(card.color)} mb-1`}>
                        {card.value}
                    </div>
                    <p className="text-xs text-gray-500">{card.subtitle}</p>
                </div>
            ))}
        </div>
    );
};

export default SummaryCards;
