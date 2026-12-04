import React, { useState, useEffect } from 'react';
import { reportsApi } from '../../api/reportsApi.js';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { Flag, ShieldCheck, Check, X, UserX, EyeOff } from 'lucide-react';

const ReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('open'); // 'open', 'dismissed', 'actioned', 'all'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, [statusFilter]);

  const loadReports = async () => {
    try {
      setLoading(true);
      const res = await reportsApi.getReports(statusFilter === 'all' ? undefined : statusFilter);
      setReports(res.data || []);
    } catch {
      toast.error('Failed to load safety reports.');
    } finally {
      setLoading(false);
    }
  };

  const handleActionReport = async (report, action, note) => {
    const confirm = await Swal.fire({
      title: 'Confirm moderation action?',
      text: `Action: ${action.replace('_', ' ').toUpperCase()} for this report.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Confirm action',
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: `btn ${action === 'dismiss' ? 'btn-info text-info-content' : 'btn-error text-error-content'} btn-sm mr-2`,
        cancelButton: 'btn btn-ghost btn-sm',
      },
      buttonsStyling: false,
    });

    if (confirm.isConfirmed) {
      try {
        await reportsApi.actionReport(report._id, {
          action,
          actionTaken: note || `Admin performed ${action} action.`,
        });
        toast.success('Report updated successfully.');
        loadReports();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not update report.');
      }
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      open: 'badge-error text-error-content',
      dismissed: 'badge-neutral text-neutral-content',
      actioned: 'badge-success text-success-content',
    };
    return map[status] || 'badge-neutral';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
            Safety & Moderation Reports
          </h1>
          <p className="text-sm text-base-content/70 mt-1">
            Review reported skills or students and enforce community standards.
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-base-content/70 font-semibold">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="select select-bordered select-sm bg-base-100 text-xs"
          >
            <option value="open">Open Reports</option>
            <option value="actioned">Actioned</option>
            <option value="dismissed">Dismissed</option>
            <option value="all">All Reports</option>
          </select>
        </div>
      </div>

      {/* Reports List */}
      <div className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20">
            <Loader text="Loading moderation reports..." />
          </div>
        ) : reports.length === 0 ? (
          <EmptyState
            icon={Flag}
            title="No reports found"
            description="There are currently no reports matching this filter. Community health is in good standing."
          />
        ) : (
          <div className="divide-y divide-base-200">
            {reports.map((rep) => (
              <div
                key={rep._id}
                className="p-6 flex flex-col md:flex-row md:items-start justify-between gap-6 hover:bg-base-200/40 transition-colors"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="badge badge-sm uppercase font-semibold badge-outline">
                      Target: {rep.targetType}
                    </span>
                    <span className={`badge badge-sm uppercase font-semibold ${getStatusBadge(rep.status)}`}>
                      {rep.status}
                    </span>
                    <span className="text-xs text-base-content/60">
                      Reported by {rep.reporter?.name} on {new Date(rep.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Target Details */}
                  <div className="text-sm text-base-content font-semibold pt-1">
                    {rep.targetType === 'skill' ? (
                      <div>
                        Skill: {rep.targetDetails?.title || 'Unknown skill'}
                        {rep.targetDetails?.owner && (
                          <span className="text-xs font-normal text-base-content/60 block">
                            Offered by: {rep.targetDetails.owner.name} ({rep.targetDetails.owner.email})
                          </span>
                        )}
                      </div>
                    ) : (
                      <div>
                        Member: {rep.targetDetails?.name || 'Unknown user'} ({rep.targetDetails?.email})
                      </div>
                    )}
                  </div>

                  {/* Reason */}
                  <div className="p-3 bg-base-200 rounded-btn text-xs text-base-content/80">
                    <span className="font-semibold block text-base-content mb-0.5">Reported Reason:</span>
                    "{rep.reason}"
                  </div>

                  {rep.actionTaken && (
                    <div className="text-xs text-base-content/60 italic">
                      Action Note: {rep.actionTaken}
                    </div>
                  )}
                </div>

                {/* Moderation Actions */}
                {rep.status === 'open' && (
                  <div className="flex flex-wrap items-center gap-2 self-end md:self-start">
                    <button
                      onClick={() =>
                        handleActionReport(
                          rep,
                          'dismiss',
                          'Report reviewed and dismissed as compliant.'
                        )
                      }
                      className="btn btn-outline btn-sm gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Dismiss</span>
                    </button>

                    {rep.targetType === 'skill' && (
                      <button
                        onClick={() =>
                          handleActionReport(
                            rep,
                            'remove_skill',
                            'Skill removed from public listings due to safety policy violation.'
                          )
                        }
                        className="btn btn-warning btn-sm gap-1 text-warning-content"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Remove Skill</span>
                      </button>
                    )}

                    <button
                      onClick={() =>
                        handleActionReport(
                          rep,
                          'ban_user',
                          'User suspended due to moderation policy violations.'
                        )
                      }
                      className="btn btn-error btn-sm gap-1 text-error-content"
                    >
                      <UserX className="w-3.5 h-3.5" />
                      <span>Ban Account</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
