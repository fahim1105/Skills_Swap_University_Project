import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi.js';
import StatCard from '../../components/StatCard.jsx';
import Loader from '../../components/Loader.jsx';
import {
  Users,
  BookOpen,
  Repeat,
  Flag,
  CheckCircle,
  Clock,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await adminApi.getAdminStats();
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="py-24">
        <Loader size="lg" text="Loading administration analytics..." />
      </div>
    );
  }

  const { counts = {}, monthlyStats = [], categoryDistribution = [] } = stats || {};

  // Semantic theme colors for pie chart
  const PIE_COLORS = [
    'var(--fallback-p, var(--p))',
    'var(--fallback-s, var(--s))',
    'var(--fallback-a, var(--a))',
    'var(--fallback-n, var(--n))',
    'var(--fallback-su, var(--su))',
    'var(--fallback-in, var(--in))',
    'var(--fallback-wa, var(--wa))',
    'var(--fallback-er, var(--er))',
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
          Platform Overview
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Real-time metrics, exchange performance, and content moderation monitoring.
        </p>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Total Users"
          value={counts.totalUsers || 0}
          icon={Users}
          description="Registered student accounts"
        />
        <StatCard
          title="Teachable Skills"
          value={counts.totalSkills || 0}
          icon={BookOpen}
          description="Active listings in directory"
        />
        <StatCard
          title="Active Swaps"
          value={counts.activeSwaps || 0}
          icon={Clock}
          description="Ongoing learning sessions"
          badgeText="In Progress"
          badgeColor="badge-success"
        />
        <StatCard
          title="Open Safety Reports"
          value={counts.openReports || 0}
          icon={Flag}
          description="Pending review by admin"
          badgeText={counts.openReports > 0 ? 'Requires Action' : null}
          badgeColor="badge-error text-error-content"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Completed Swaps */}
        <div className="card bg-base-100 border border-base-300 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-base-200">
            <div>
              <h2 className="text-lg font-bold text-base-content">
                Completed Swaps (6-Month Trend)
              </h2>
              <p className="text-xs text-base-content/60">
                Number of finished peer learning sessions
              </p>
            </div>
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="month" stroke="currentColor" fontSize={12} />
                <YAxis stroke="currentColor" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--fallback-b1, var(--b1))',
                    borderColor: 'var(--fallback-b3, var(--b3))',
                    borderRadius: 'var(--rounded-btn, 0.5rem)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="completed" fill="var(--fallback-p, var(--p))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Category Distribution */}
        <div className="card bg-base-100 border border-base-300 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-base-200">
            <div>
              <h2 className="text-lg font-bold text-base-content">
                Skills by Academic Domain
              </h2>
              <p className="text-xs text-base-content/60">
                Distribution across categories
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--fallback-b1, var(--b1))',
                    borderColor: 'var(--fallback-b3, var(--b3))',
                    borderRadius: 'var(--rounded-btn, 0.5rem)',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
