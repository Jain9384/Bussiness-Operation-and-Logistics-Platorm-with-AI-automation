// frontend/src/components/Dashboard/DailySummaryCard.jsx
import React, { useState, useEffect } from 'react';
import { db, auth } from '../../services/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { Sparkles, TrendingUp, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import axios from 'axios';

export default function DailySummaryCard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'dailySummaries'),
      orderBy('date', 'desc'),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const doc = snapshot.docs[0];
        setSummary({ id: doc.id, ...doc.data() });
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  async function generateSummary() {
    setGenerating(true);
    try {
      const token = await auth.currentUser.getIdToken();
      await axios.post(
        `${process.env.REACT_APP_API_URL}/daily-summary/generate`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error('Generation error:', error);
    } finally {
      setGenerating(false);
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-sm p-6 border border-blue-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">Daily AI Summary</h2>
        </div>
        <button
          onClick={generateSummary}
          disabled={generating}
          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition disabled:text-gray-400"
          title="Generate New Summary"
        >
          <RefreshCw className={`w-5 h-5 ${generating ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {!summary ? (
        <div className="text-center py-8">
          <Sparkles className="w-12 h-12 text-blue-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-3">No summary available yet</p>
          <button
            onClick={generateSummary}
            disabled={generating}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            {generating ? 'Generating...' : 'Generate Summary'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* AI Generated Summary */}
          <div className="bg-white rounded-lg p-4 border border-blue-200">
            <p className="text-gray-700 leading-relaxed">
              {summary.aiSummary}
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-lg p-3 text-center border border-gray-200">
              <TrendingUp className="w-5 h-5 text-blue-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-gray-900">
                {summary.stats?.totalOrders || 0}
              </p>
              <p className="text-xs text-gray-500">Total Orders</p>
            </div>
            <div className="bg-white rounded-lg p-3 text-center border border-gray-200">
              <AlertTriangle className="w-5 h-5 text-red-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-gray-900">
                {summary.stats?.pendingOrders || 0}
              </p>
              <p className="text-xs text-gray-500">Pending</p>
            </div>
            <div className="bg-white rounded-lg p-3 text-center border border-gray-200">
              <CheckCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-gray-900">
                {summary.stats?.deliveredOrders || 0}
              </p>
              <p className="text-xs text-gray-500">Delivered</p>
            </div>
          </div>

          {/* Key Insights */}
          {summary.stats?.trends && (
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2 text-sm">Key Trends</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <p>• Critical Rate: {summary.stats.trends.criticalRate}%</p>
                <p>• Resolution Rate: {summary.stats.trends.resolutionRate}%</p>
                <p>• Most Common: {summary.stats.trends.mostCommonType}</p>
              </div>
            </div>
          )}

          {/* Recommendations */}
          {summary.recommendations && summary.recommendations.length > 0 && (
            <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
              <h3 className="font-semibold text-gray-900 mb-2 text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Recommendations
              </h3>
              <div className="space-y-2">
                {summary.recommendations.slice(0, 2).map((rec, idx) => (
                  <div key={idx} className="text-sm">
                    <p className="font-medium text-gray-900">{rec.title}</p>
                    <p className="text-gray-600">{rec.action}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-xs text-gray-500 text-center pt-2">
            Generated: {summary.generatedAt?.toDate ?
              new Date(summary.generatedAt.toDate()).toLocaleString() : 'Recently'}
          </div>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-blue-200">
        <p className="text-xs text-gray-500">
          🤖 AI-powered analysis of your daily logistics operations
        </p>
      </div>
    </div>
  );
}
