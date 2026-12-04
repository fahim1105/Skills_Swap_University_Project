import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { skillsApi } from '../../api/skillsApi.js';
import { requestsApi } from '../../api/requestsApi.js';
import StatCard from '../../components/StatCard.jsx';
import SkillCard from '../../components/SkillCard.jsx';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import {
  BookOpen,
  Calendar,
  Inbox,
  CheckCircle,
  Clock,
  ArrowRight,
  Sparkles,
  Check,
  X,
  MessageSquare,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    mySkillsCount: 0,
    pendingCount: 0,
    activeCount: 0,
    completedCount: 0,
  });
  const [pendingRequests, setPendingRequests] = useState([]);
  const [activeSwaps, setActiveSwaps] = useState([]);
  const [suggestedMatches, setSuggestedMatches] = useState([]);
  const [monthlyChartData, setMonthlyChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [mySkillsRes, incomingRes, outgoingRes, suggestedRes] =
        await Promise.all([
          skillsApi.getMySkills(),
          requestsApi.getMyRequests('incoming'),
          requestsApi.getMyRequests('outgoing'),
          skillsApi.getSuggestedMatches(),
        ]);

      const incoming = incomingRes.data || [];
      const outgoing = outgoingRes.data || [];
      const allRequests = [...incoming, ...outgoing];

      const pending = incoming.filter((r) => r.status === 'pending');
      const active = allRequests.filter((r) => r.status === 'accepted');
      const completed = allRequests.filter((r) => r.status === 'completed');

      setStats({
        mySkillsCount: mySkillsRes.data?.length || 0,
        pendingCount: pending.length,
        activeCount: active.length,
        completedCount: completed.length,
      });

      setPendingRequests(pending.slice(0, 5));
      setActiveSwaps(active.slice(0, 5));
      setSuggestedMatches(suggestedRes.data || []);

      // Mock or aggregate monthly completed data
      const monthNames = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
      const chart = monthNames.map((m, idx) => ({
        month: m,
        swaps: idx === 5 ? completed.length : Math.max(0, (idx * 2) % 4),
      }));
      setMonthlyChartData(chart);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRequestStatus = async (requestId, newStatus) => {
    try {
      await requestsApi.updateRequestStatus(requestId, newStatus);
      toast.success(`Request ${newStatus} successfully.`);
      loadDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update request.');
    }
  };

  if (loading) {
    return (
      <div className="py-24">
        <Loader size="lg" text="Loading your student dashboard..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="card bg-base-100 border border-base-300 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-base-200 text-xs font-semibold text-primary mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Active Student Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-base-content tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-sm text-base-content/70">
            Track your ongoing skill exchanges, incoming peer proposals, and scheduled learning sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/my-skills" className="btn btn-primary btn-sm gap-2">
            <BookOpen className="w-4 h-4" />
            <span>Manage My Skills</span>
          </Link>
          <Link to="/availability" className="btn btn-outline btn-sm gap-2">
            <Calendar className="w-4 h-4" />
            <span>Availability</span>
          </Link>
        </div>
      </div>

      {/* Stats Counter Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="My Teachable Skills"
          value={stats.mySkillsCount}
          icon={BookOpen}
          description="Offered in public directory"
        />
        <StatCard
          title="Pending Requests"
          value={stats.pendingCount}
          icon={Inbox}
          description="Awaiting your response"
          badgeText={stats.pendingCount > 0 ? 'Action Needed' : null}
          badgeColor="badge-warning"
        />
        <StatCard
          title="Active Swaps"
          value={stats.activeCount}
          icon={Clock}
          description="Accepted learning partners"
          badgeText={stats.activeCount > 0 ? 'Live' : null}
          badgeColor="badge-success"
        />
        <StatCard
          title="Completed Swaps"
          value={stats.completedCount}
          icon={CheckCircle}
          description="Finished exchange sessions"
        />
      </div>

      {/* Two Column Layout: Pending Proposals & Monthly Progress Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Requests */}
        <div className="card bg-base-100 border border-base-300 p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-base-200">
              <div className="flex items-center gap-2">
                <Inbox className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold text-base-content">
                  Pending Swap Requests
                </h2>
              </div>
              <Link
                to="/requests"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View all requests
              </Link>
            </div>

            {pendingRequests.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="No pending proposals"
                description="When another student requests to learn from your schedule, it will appear here."
              />
            ) : (
              <div className="space-y-3">
                {pendingRequests.map((req) => (
                  <div
                    key={req._id}
                    className="p-4 rounded-box border border-base-300 bg-base-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-base-content">
                          {req.from?.name}
                        </span>
                        <span className="badge badge-sm badge-warning">
                          Pending
                        </span>
                      </div>
                      <p className="text-xs text-base-content/70">
                        Wants to learn <strong>{req.wantedSkill?.title}</strong> in exchange for <strong>{req.offeredSkill?.title}</strong>
                      </p>
                      <span className="text-xs text-base-content/60 block">
                        Proposed time: {req.day} ({req.slot?.startTime} - {req.slot?.endTime})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleUpdateRequestStatus(req._id, 'accepted')}
                        className="btn btn-success btn-xs gap-1 text-success-content"
                        title="Accept proposal and book slot"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={() => handleUpdateRequestStatus(req._id, 'rejected')}
                        className="btn btn-error btn-xs gap-1 text-error-content"
                        title="Decline proposal"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Monthly Swaps Completed Chart */}
        <div className="card bg-base-100 border border-base-300 p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-base-200">
              <h2 className="text-lg font-bold text-base-content">
                Completed Swaps Activity
              </h2>
              <span className="text-xs text-base-content/60">
                Monthly completion rate
              </span>
            </div>

            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyChartData}>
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
                  <Bar dataKey="swaps" fill="var(--fallback-p, var(--p))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Active Learning Swaps */}
      <div className="card bg-base-100 border border-base-300 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-base-200">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-secondary" />
            <h2 className="text-lg font-bold text-base-content">
              Active Accepted Sessions
            </h2>
          </div>
          <Link
            to="/chat"
            className="btn btn-outline btn-sm gap-1.5"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Open In-App Chat</span>
          </Link>
        </div>

        {activeSwaps.length === 0 ? (
          <EmptyState
            title="No active sessions"
            description="When a swap request is accepted, your meeting schedule and messaging channel will show up here."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeSwaps.map((swap) => {
              const partner = swap.from?._id === user?._id ? swap.to : swap.from;
              return (
                <div
                  key={swap._id}
                  className="p-4 rounded-box border border-base-300 bg-base-200 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-base-content">
                        {partner?.name}
                      </span>
                      <span className="badge badge-success badge-sm text-success-content">
                        Accepted
                      </span>
                    </div>
                    <div className="text-xs text-base-content/80">
                      Exchanging: <strong>{swap.offeredSkill?.title}</strong> ↔ <strong>{swap.wantedSkill?.title}</strong>
                    </div>
                    <div className="text-xs text-base-content/60">
                      Scheduled: {swap.day} ({swap.slot?.startTime} - {swap.slot?.endTime})
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-base-300">
                    <Link
                      to="/chat"
                      className="btn btn-primary btn-xs gap-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat</span>
                    </Link>
                    <button
                      onClick={() => handleUpdateRequestStatus(swap._id, 'completed')}
                      className="btn btn-outline btn-xs gap-1 text-success"
                      title="Mark session as complete"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark Complete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Suggested Matches Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-base-content flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent" />
              <span>Suggested Peer Matches</span>
            </h2>
            <p className="text-xs text-base-content/70">
              Students who teach a skill you want and are looking for a skill you teach.
            </p>
          </div>
          <Link
            to="/explore"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Explore directory
          </Link>
        </div>

        {suggestedMatches.length === 0 ? (
          <div className="p-6 rounded-box bg-base-100 border border-base-300 text-center text-sm text-base-content/70">
            Add more teachable skills and wanted skills in your profile to trigger smart reciprocal matching!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {suggestedMatches.slice(0, 3).map((match) => (
              <SkillCard key={match._id} skill={match} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
