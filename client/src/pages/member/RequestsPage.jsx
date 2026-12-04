import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { requestsApi } from '../../api/requestsApi.js';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import {
  Inbox,
  Send,
  Check,
  X,
  MessageSquare,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

const RequestsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('incoming'); // 'incoming' or 'outgoing'
  const [statusFilter, setStatusFilter] = useState('all');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, [activeTab]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const res = await requestsApi.getMyRequests(activeTab);
      setRequests(res.data || []);
    } catch {
      toast.error('Failed to load swap proposals.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus, promptMsg) => {
    if (['rejected', 'cancelled'].includes(newStatus)) {
      const result = await Swal.fire({
        title: `Confirm ${newStatus}?`,
        text: promptMsg || `Are you sure you want to ${newStatus} this swap request?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: `Yes, ${newStatus}`,
        cancelButtonText: 'Back',
        customClass: {
          confirmButton: 'btn btn-error btn-sm text-error-content mr-2',
          cancelButton: 'btn btn-ghost btn-sm',
        },
        buttonsStyling: false,
      });
      if (!result.isConfirmed) return;
    }

    try {
      await requestsApi.updateRequestStatus(requestId, newStatus);
      toast.success(`Request status updated to ${newStatus}.`);
      loadRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update request.');
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (statusFilter === 'all') return true;
    return r.status === statusFilter;
  });

  const getStatusBadge = (status) => {
    const map = {
      pending: 'badge-warning text-warning-content',
      accepted: 'badge-success text-success-content',
      rejected: 'badge-error text-error-content',
      cancelled: 'badge-neutral text-neutral-content',
      completed: 'badge-primary text-primary-content',
    };
    return map[status] || 'badge-neutral';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
          Swap Requests & Proposals
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Review peer swap proposals, manage active learning agreements, and schedule upcoming sessions.
        </p>
      </div>

      {/* Tabs and Filters */}
      <div className="card bg-base-100 border border-base-300 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Navigation Tabs */}
        <div className="join">
          <button
            onClick={() => setActiveTab('incoming')}
            className={`join-item btn btn-sm ${
              activeTab === 'incoming' ? 'btn-primary' : 'btn-outline'
            } gap-2`}
          >
            <Inbox className="w-4 h-4" />
            <span>Incoming Proposals</span>
          </button>
          <button
            onClick={() => setActiveTab('outgoing')}
            className={`join-item btn btn-sm ${
              activeTab === 'outgoing' ? 'btn-primary' : 'btn-outline'
            } gap-2`}
          >
            <Send className="w-4 h-4" />
            <span>Sent Proposals</span>
          </button>
        </div>

        {/* Status Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-base-content/70 font-semibold">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="select select-bordered select-sm bg-base-100 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Request List */}
      {loading ? (
        <div className="py-20">
          <Loader text="Fetching requests..." />
        </div>
      ) : filteredRequests.length === 0 ? (
        <EmptyState
          icon={activeTab === 'incoming' ? Inbox : Send}
          title={
            activeTab === 'incoming'
              ? 'No incoming requests found'
              : 'You have not sent any requests yet'
          }
          description="Explore skills on the public directory and propose swaps to other students."
        />
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((req) => {
            const isIncoming = req.to?._id === user?._id;
            const partner = isIncoming ? req.from : req.to;

            return (
              <div
                key={req._id}
                className="card bg-base-100 border border-base-300 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-base-content/20 transition-all"
              >
                {/* Left: Proposal Details */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-bold text-base text-base-content">
                      {partner?.name}
                    </span>
                    <span className={`badge badge-sm uppercase font-semibold ${getStatusBadge(req.status)}`}>
                      {req.status}
                    </span>
                    <span className="text-xs text-base-content/50">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="text-sm text-base-content/80 space-y-1">
                    <div>
                      {isIncoming ? (
                        <>
                          Classmate wants to learn: <strong className="text-base-content">{req.wantedSkill?.title}</strong>
                        </>
                      ) : (
                        <>
                          You requested to learn: <strong className="text-base-content">{req.wantedSkill?.title}</strong>
                        </>
                      )}
                    </div>
                    <div>
                      Offered in return: <strong className="text-base-content">{req.offeredSkill?.title}</strong>
                    </div>
                  </div>

                  {/* Scheduled Slot */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-base-content/70 pt-1">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-primary" />
                      <span>{req.day}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-secondary" />
                      <span>{req.slot?.startTime} - {req.slot?.endTime}</span>
                    </span>
                  </div>

                  {req.message && (
                    <div className="p-3 rounded-btn bg-base-200 text-xs text-base-content/80 italic mt-2">
                      "{req.message}"
                    </div>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap items-center gap-2 self-end md:self-center">
                  {/* Incoming Pending Actions */}
                  {isIncoming && req.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(req._id, 'accepted')}
                        className="btn btn-success btn-sm gap-1 text-success-content"
                      >
                        <Check className="w-4 h-4" />
                        <span>Accept Proposal</span>
                      </button>
                      <button
                        onClick={() =>
                          handleStatusUpdate(
                            req._id,
                            'rejected',
                            'Rejecting will decline this proposal and notify the peer.'
                          )
                        }
                        className="btn btn-outline btn-error btn-sm gap-1"
                      >
                        <X className="w-4 h-4" />
                        <span>Decline</span>
                      </button>
                    </>
                  )}

                  {/* Outgoing Pending Actions */}
                  {!isIncoming && req.status === 'pending' && (
                    <button
                      onClick={() =>
                        handleStatusUpdate(
                          req._id,
                          'cancelled',
                          'Cancelling will withdraw your request.'
                        )
                      }
                      className="btn btn-outline btn-sm text-error hover:bg-error/10"
                    >
                      Withdraw Request
                    </button>
                  )}

                  {/* Accepted Actions (both participants) */}
                  {req.status === 'accepted' && (
                    <>
                      <Link
                        to="/chat"
                        className="btn btn-primary btn-sm gap-1.5"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Open Chat</span>
                      </Link>
                      <button
                        onClick={() => handleStatusUpdate(req._id, 'completed')}
                        className="btn btn-outline btn-sm text-success"
                      >
                        Mark Completed
                      </button>
                      <button
                        onClick={() =>
                          handleStatusUpdate(
                            req._id,
                            'cancelled',
                            'Cancelling this accepted swap will free up the time slot again.'
                          )
                        }
                        className="btn btn-ghost btn-sm text-xs text-error hover:bg-error/10"
                      >
                        Cancel Session
                      </button>
                    </>
                  )}

                  {req.status === 'completed' && (
                    <span className="badge badge-outline badge-success text-xs font-semibold py-3 px-3 gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Completed</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RequestsPage;
