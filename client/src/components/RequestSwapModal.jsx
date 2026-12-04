import React, { useState, useEffect } from 'react';
import { skillsApi } from '../api/skillsApi.js';
import { requestsApi } from '../api/requestsApi.js';
import toast from 'react-hot-toast';
import { Send, X, AlertCircle } from 'lucide-react';
import Loader from './Loader.jsx';

const RequestSwapModal = ({
  isOpen,
  onClose,
  targetSkill,
  selectedSlot,
  selectedDay,
  onSuccess,
}) => {
  const [mySkills, setMySkills] = useState([]);
  const [selectedOfferSkillId, setSelectedOfferSkillId] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadMySkills();
    }
  }, [isOpen]);

  const loadMySkills = async () => {
    try {
      setLoading(true);
      const res = await skillsApi.getMySkills();
      setMySkills(res.data || []);
      if (res.data?.length > 0) {
        setSelectedOfferSkillId(res.data[0]._id);
      }
    } catch {
      toast.error('Failed to load your skills for the swap proposal.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedOfferSkillId) {
      toast.error('Please select a skill you can teach in return.');
      return;
    }

    if (!selectedSlot || !selectedDay) {
      toast.error('Please choose a free availability slot for this session.');
      return;
    }

    try {
      setSubmitting(true);
      await requestsApi.createSwapRequest({
        to: targetSkill.owner._id,
        offeredSkill: selectedOfferSkillId,
        wantedSkill: targetSkill._id,
        slot: selectedSlot._id,
        day: selectedDay,
        message: message.trim(),
      });

      toast.success('Swap request successfully sent! Waiting for partner response.');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send swap request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box bg-base-100 border border-base-300 max-w-lg p-6">
        <div className="flex items-center justify-between pb-3 border-b border-base-200">
          <h3 className="text-lg font-bold text-base-content">
            Propose Skill Swap
          </h3>
          <button
            onClick={onClose}
            className="btn btn-ghost btn-circle btn-sm"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-base-content/70" />
          </button>
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading your available skills..." />
          </div>
        ) : mySkills.length === 0 ? (
          <div className="py-6 text-center space-y-4">
            <div className="p-3 rounded-full bg-warning/10 text-warning inline-block">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h4 className="font-semibold text-base-content">
              No Teachable Skills Listed
            </h4>
            <p className="text-sm text-base-content/70 max-w-sm mx-auto">
              Skill Swap requires a mutual exchange. You need to list at least one skill you can teach before sending swap proposals.
            </p>
            <div className="pt-2">
              <a href="/my-skills" className="btn btn-primary btn-sm">
                Add a Teachable Skill
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            {/* Target Skill Information */}
            <div className="p-3 rounded-btn bg-base-200 text-sm space-y-1">
              <div className="text-xs text-base-content/60 uppercase tracking-wider font-semibold">
                You want to learn
              </div>
              <div className="font-semibold text-base-content">
                {targetSkill.title}
              </div>
              <div className="text-xs text-base-content/70">
                Taught by {targetSkill.owner?.name}
              </div>
            </div>

            {/* Selected Session Time */}
            <div className="p-3 rounded-btn bg-base-200 text-sm space-y-1">
              <div className="text-xs text-base-content/60 uppercase tracking-wider font-semibold">
                Selected Session Time
              </div>
              <div className="font-medium text-base-content">
                {selectedDay} ({selectedSlot?.startTime} - {selectedSlot?.endTime})
              </div>
            </div>

            {/* Offered Skill Dropdown */}
            <div>
              <label className="label">
                <span className="label-text font-semibold text-base-content">
                  Which skill will you teach in return?
                </span>
              </label>
              <select
                value={selectedOfferSkillId}
                onChange={(e) => setSelectedOfferSkillId(e.target.value)}
                className="select select-bordered w-full bg-base-100"
                required
              >
                {mySkills.map((sk) => (
                  <option key={sk._id} value={sk._id}>
                    {sk.title} ({sk.level})
                  </option>
                ))}
              </select>
            </div>

            {/* Optional Note */}
            <div>
              <label className="label">
                <span className="label-text font-semibold text-base-content">
                  Introductory note or swap goals
                </span>
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Hi! I am eager to learn this topic and share my skills with you..."
                className="textarea textarea-bordered w-full bg-base-100 h-24"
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
                className="btn btn-primary btn-sm gap-2"
              >
                {submitting ? (
                  <span className="loading loading-spinner loading-xs"></span>
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Send Swap Request</span>
              </button>
            </div>
          </form>
        )}
      </div>
      <div className="modal-backdrop bg-neutral/40" onClick={onClose}></div>
    </div>
  );
};

export default RequestSwapModal;
