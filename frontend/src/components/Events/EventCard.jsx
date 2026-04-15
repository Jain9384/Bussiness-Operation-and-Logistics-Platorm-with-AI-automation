// frontend/src/components/Events/EventCard.jsx
import React from 'react';
import { format } from 'date-fns';
import { Edit, CheckCircle } from 'lucide-react';

export default function EventCard({ event, onEdit, onUpdate }) {
  const severityColors = {
    CRITICAL: 'bg-red-500',
    HIGH: 'bg-blue-600',
    MEDIUM: 'bg-blue-600',
    LOW: 'bg-green-500'
  };

  const statusColors = {
    RESOLVED: 'bg-green-100 text-green-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    PENDING: 'bg-gray-100 text-gray-800'
  };

  async function handleResolve() {
    if (window.confirm('Mark this event as resolved?')) {
      await onUpdate(event.id, { 
        status: 'RESOLVED',
        resolvedAt: new Date()
      });
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden">
      <div className={`h-2 ${severityColors[event.severity]}`} />
      
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className="text-xs font-medium text-gray-500">{event.type}</span>
            <h3 className="text-lg font-semibold text-gray-900 mt-1">
              {event.description}
            </h3>
          </div>
          <button
            onClick={onEdit}
            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
          >
            <Edit className="w-4 h-4" />
          </button>
        </div>

        {event.location && (
          <p className="text-sm text-gray-600 mb-3">📍 {event.location}</p>
        )}

        <div className="flex items-center justify-between">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[event.status]}`}>
            {event.status}
          </span>
          <span className="text-xs text-gray-500">
            {event.timestamp?.toDate ? 
              format(event.timestamp.toDate(), 'MMM dd, HH:mm') : 'N/A'}
          </span>
        </div>

        {event.status !== 'RESOLVED' && (
          <button
            onClick={handleResolve}
            className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition"
          >
            <CheckCircle className="w-4 h-4" />
            Mark as Resolved
          </button>
        )}
      </div>
    </div>
  );
}
