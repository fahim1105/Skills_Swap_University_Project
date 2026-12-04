import React from 'react';
import { Calendar, Clock, CheckCircle } from 'lucide-react';

const SlotPicker = ({
  slots = [],
  selectedSlot = null,
  selectedDay = null,
  onSelect = null,
  selectable = false,
}) => {
  if (!slots || slots.length === 0) {
    return (
      <div className="p-4 rounded-btn bg-base-200 border border-base-300 text-sm text-base-content/70 text-center">
        No active availability slots listed by this member currently.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {slots.map((slot) => {
        const isWeekly = slot.repeat === 'weekly';
        const days = isWeekly ? slot.days || [] : [slot.date];
        const bookedDays = slot.bookedDays || [];
        const isFullyBooked =
          slot.status === 'booked' || (isWeekly && days.length > 0 && days.every((d) => bookedDays.includes(d)));
        const isPartiallyBooked = !isFullyBooked && bookedDays.length > 0;

        return (
          <div
            key={slot._id}
            className={`border rounded-box p-4 transition-all ${
              isFullyBooked
                ? 'opacity-65 bg-base-200 border-base-300'
                : selectable
                ? 'hover:border-primary'
                : 'bg-base-100'
            } ${
              !isFullyBooked && selectedSlot?._id === slot._id
                ? 'border-primary bg-base-200 shadow-sm'
                : 'border-base-300 bg-base-100'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="text-xs font-semibold uppercase tracking-wider text-base-content/70">
                  {isWeekly ? 'Weekly recurring' : 'One-time session'}
                </span>
                <span
                  className={`badge badge-xs font-semibold ${
                    isFullyBooked
                      ? 'badge-warning text-warning-content'
                      : isPartiallyBooked
                      ? 'badge-info text-info-content'
                      : 'badge-success text-success-content'
                  }`}
                >
                  {isFullyBooked ? 'Booked' : isPartiallyBooked ? 'Partial' : 'Free'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-base-content/80">
                <Clock className="w-3.5 h-3.5 text-secondary" />
                <span>
                  {slot.startTime} - {slot.endTime}
                </span>
              </div>
            </div>

            {/* Day / Date Pills */}
            <div className="flex flex-wrap gap-2 mt-2">
              {days.map((dayItem, dIdx) => {
                const isDayBooked = slot.status === 'booked' || bookedDays.includes(dayItem);
                const isDaySelected =
                  !isDayBooked && selectedSlot?._id === slot._id && selectedDay === dayItem;

                return (
                  <button
                    key={dIdx}
                    type="button"
                    disabled={!selectable || isDayBooked}
                    onClick={() => !isDayBooked && onSelect && onSelect(slot, dayItem)}
                    title={isDayBooked ? `${dayItem} is already booked` : `Select ${dayItem}`}
                    className={`badge badge-md py-3 px-3.5 transition-all text-xs font-medium flex items-center gap-1.5 ${
                      isDayBooked
                        ? 'badge-ghost opacity-55 line-through cursor-not-allowed'
                        : isDaySelected
                        ? 'badge-primary text-primary-content shadow-sm'
                        : 'badge-outline border-base-300 hover:border-primary cursor-pointer'
                    }`}
                  >
                    {isDaySelected && <CheckCircle className="w-3 h-3" />}
                    <span>{dayItem}</span>
                    {isDayBooked && <span className="text-[10px] no-underline">(Booked)</span>}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SlotPicker;
