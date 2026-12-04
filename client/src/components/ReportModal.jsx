import React, { useState } from 'react';
import { reportsApi } from '../api/reportsApi.js';
import toast from 'react-hot-toast';
import { Flag, X } from 'lucide-react';

const ReportModal = ({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetName = '',
}) => {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error('Please specify a reason for this report.');
      return;
    }

    try {
      setSubmitting(true);
      await reportsApi.createReport({
        targetType,
        targetId,
        reason: reason.trim(),
      });

      toast.success('Report submitted. Our student moderation team will review it.');
      setReason('');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box bg-base-100 border border-base-300 max-w-md p-6">
        <div className="flex items-center justify-between pb-3 border-b border-base-200">
          <div className="flex items-center gap-2 text-error">
            <Flag className="w-5 h-5" />
            <h3 className="text-lg font-bold text-base-content">
              Report {targetType === 'user' ? 'Member' : 'Skill'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="btn btn-ghost btn-circle btn-sm"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-base-content/70" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <p className="text-sm text-base-content/70">
            Reporting helps maintain a safe, welcoming, and productive academic community.
            {targetName && (
              <span className="block font-semibold text-base-content mt-1">
                Target: {targetName}
              </span>
            )}
          </p>

          <div>
            <label className="label">
              <span className="label-text font-semibold text-base-content">
                Reason for report
              </span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe the issue (inappropriate content, misleading skill description, spam, or no-shows)..."
              className="textarea textarea-bordered w-full bg-base-100 h-28"
              required
            ></textarea>
          </div>

          <div className="modal-action pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost btn-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-error btn-sm gap-2"
            >
              {submitting ? (
                <span className="loading loading-spinner loading-xs"></span>
              ) : (
                <Flag className="w-4 h-4" />
              )}
              <span>Submit Report</span>
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-neutral/40" onClick={onClose}></div>
    </div>
  );
};

export default ReportModal;
