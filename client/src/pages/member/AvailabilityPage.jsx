import React, { useState, useEffect } from 'react';
import { slotsApi } from '../../api/slotsApi.js';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { Calendar, Clock, Plus, Trash2, AlertCircle, CheckCircle } from 'lucide-react';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const AvailabilityPage = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Slot creation form
  const [repeat, setRepeat] = useState('weekly'); // 'weekly' or 'one-time'
  const [selectedDays, setSelectedDays] = useState(['Monday']);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('20:00');

  useEffect(() => {
    loadSlots();
  }, []);

  const loadSlots = async () => {
    try {
      setLoading(true);
      const res = await slotsApi.getMySlots();
      setSlots(res.data || []);
    } catch {
      toast.error('Failed to load your availability schedule.');
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (day) => {
    if (selectedDays.includes(day)) {
      if (selectedDays.length === 1) {
        toast.error('At least one day must be selected.');
        return;
      }
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();

    if (repeat === 'weekly' && selectedDays.length === 0) {
      toast.error('Please choose at least one day of the week.');
      return;
    }

    if (repeat === 'one-time' && !date) {
      toast.error('Please specify a date for the one-time availability.');
      return;
    }

    if (startTime >= endTime) {
      toast.error('Session end time must be after start time.');
      return;
    }

    try {
      setSubmitting(true);
      await slotsApi.createSlot({
        repeat,
        days: repeat === 'weekly' ? selectedDays : [],
        date: repeat === 'one-time' ? date : null,
        startTime,
        endTime,
      });

      toast.success('Availability slot published successfully.');
      loadSlots();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Overlap error: slot conflicts with existing schedule.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSlot = async (slotId) => {
    const confirm = await Swal.fire({
      title: 'Remove availability slot?',
      text: 'Peers will no longer be able to select this time window.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, remove',
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: 'btn btn-error btn-sm text-error-content mr-2',
        cancelButton: 'btn btn-ghost btn-sm',
      },
      buttonsStyling: false,
    });

    if (confirm.isConfirmed) {
      try {
        await slotsApi.deleteSlot(slotId);
        toast.success('Availability window removed.');
        loadSlots();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not delete slot.');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-base-300">
        <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
          My Availability Schedule
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Publish free hours when you are open for skill exchange sessions. Overlap validation prevents conflicting appointments.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form: Add New Free Slot */}
        <div className="card bg-base-100 border border-base-300 p-6 shadow-sm h-fit space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-base-content flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              <span>Add Open Time Slot</span>
            </h2>
            <p className="text-xs text-base-content/70">
              Slots are shown on your skill detail pages so classmates can book sessions.
            </p>
          </div>

          <form onSubmit={handleCreateSlot} className="space-y-4">
            {/* Repeat Type: Weekly vs One-Time */}
            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold text-base-content">
                  Schedule Type
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRepeat('weekly')}
                  className={`btn btn-sm ${
                    repeat === 'weekly' ? 'btn-primary' : 'btn-outline'
                  }`}
                >
                  Weekly Recurring
                </button>
                <button
                  type="button"
                  onClick={() => setRepeat('one-time')}
                  className={`btn btn-sm ${
                    repeat === 'one-time' ? 'btn-primary' : 'btn-outline'
                  }`}
                >
                  One-Time Date
                </button>
              </div>
            </div>

            {/* Weekly Days Picker */}
            {repeat === 'weekly' ? (
              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold text-base-content">
                    Days of the Week
                  </span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS_OF_WEEK.map((d) => {
                    const isSelected = selectedDays.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleDay(d)}
                        className={`btn btn-xs ${
                          isSelected ? 'btn-primary' : 'btn-outline'
                        }`}
                      >
                        {d.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* One-time Date Input */
              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold text-base-content">
                    Date
                  </span>
                </label>
                <input
                  type="date"
                  value={date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDate(e.target.value)}
                  className="input input-bordered w-full bg-base-100 text-sm"
                  required
                />
              </div>
            )}

            {/* Time Window */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold text-base-content">
                    Start Time
                  </span>
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="input input-bordered w-full bg-base-100 text-sm"
                  required
                />
              </div>

              <div>
                <label className="label py-1">
                  <span className="label-text text-xs font-semibold text-base-content">
                    End Time
                  </span>
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="input input-bordered w-full bg-base-100 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full gap-2 text-sm"
            >
              {submitting ? (
                <span className="loading loading-spinner loading-xs"></span>
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>Publish Time Slot</span>
            </button>
          </form>
        </div>

        {/* List of Active Slots */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-base-content flex items-center gap-2">
              <Calendar className="w-5 h-5 text-secondary" />
              <span>Current Availability Windows ({slots.length})</span>
            </h2>
          </div>

          {loading ? (
            <div className="py-12">
              <Loader text="Loading your schedule..." />
            </div>
          ) : slots.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No availability published"
              description="Add your first time slot using the form on the left. Peers will use these times to propose sessions."
            />
          ) : (
            <div className="space-y-3">
              {slots.map((slot) => {
                const isWeekly = slot.repeat === 'weekly';
                const daysList = isWeekly ? slot.days || [] : [slot.date];

                return (
                  <div
                    key={slot._id}
                    className="card bg-base-100 border border-base-300 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="badge badge-sm badge-outline font-semibold">
                          {isWeekly ? 'Weekly recurring' : 'One-time session'}
                        </span>
                        <span
                          className={`badge badge-sm ${
                            slot.status === 'booked'
                              ? 'badge-warning'
                              : 'badge-success text-success-content'
                          }`}
                        >
                          {slot.status === 'booked' ? 'Booked' : 'Free'}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {daysList.map((d, idx) => {
                          const isDayBooked = slot.status === 'booked' || (slot.bookedDays || []).includes(d);
                          return (
                            <span
                              key={idx}
                              className={`badge badge-sm font-medium ${
                                isDayBooked ? 'badge-warning text-warning-content' : 'badge-neutral'
                              }`}
                            >
                              {d}{isDayBooked ? ' (Booked)' : ''}
                            </span>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-base-content/80 pt-1">
                        <Clock className="w-3.5 h-3.5 text-primary" />
                        <span>
                          {slot.startTime} to {slot.endTime}
                        </span>
                      </div>
                    </div>

                    <div className="self-end sm:self-center">
                      <button
                        onClick={() => handleDeleteSlot(slot._id)}
                        disabled={slot.status === 'booked'}
                        className="btn btn-ghost btn-sm text-xs text-error hover:bg-error/10 gap-1.5"
                        title={
                          slot.status === 'booked'
                            ? 'Cannot delete a booked session'
                            : 'Delete slot'
                        }
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AvailabilityPage;
