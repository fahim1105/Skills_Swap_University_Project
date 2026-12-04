// Helper to convert HH:mm to minutes from midnight
export const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

// Check if two time intervals overlap (strictly start < end && end > start)
export const isTimeOverlap = (startA, endA, startB, endB) => {
  const aStart = timeToMinutes(startA);
  const aEnd = timeToMinutes(endA);
  const bStart = timeToMinutes(bStartCheck => bStartCheck);
  const bEnd = timeToMinutes(endB);
  const actualBStart = timeToMinutes(startB);

  return aStart < bEnd && aEnd > actualBStart;
};

// Map Date string (YYYY-MM-DD) to Day name
export const getDayNameFromDate = (dateStr) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const date = new Date(dateStr + 'T00:00:00');
  return days[date.getDay()];
};

// Check if a candidate slot overlaps with any existing slot for the same member
export const checkSlotOverlap = (newSlot, existingSlots, excludeSlotId = null) => {
  const newStartMin = timeToMinutes(newSlot.startTime);
  const newEndMin = timeToMinutes(newSlot.endTime);

  if (newStartMin >= newEndMin) {
    return {
      hasOverlap: true,
      message: 'End time must be after start time.',
    };
  }

  for (const slot of existingSlots) {
    if (excludeSlotId && slot._id.toString() === excludeSlotId.toString()) {
      continue;
    }

    const slotStartMin = timeToMinutes(slot.startTime);
    const slotEndMin = timeToMinutes(slot.endTime);

    // Check if times overlap
    const timesOverlap = newStartMin < slotEndMin && newEndMin > slotStartMin;
    if (!timesOverlap) continue;

    // Both are weekly: check common days
    if (newSlot.repeat === 'weekly' && slot.repeat === 'weekly') {
      const commonDays = (newSlot.days || []).filter((d) => (slot.days || []).includes(d));
      if (commonDays.length > 0) {
        return {
          hasOverlap: true,
          message: `Slot overlaps with an existing weekly slot on ${commonDays.join(', ')} (${slot.startTime} - ${slot.endTime}).`,
          conflictingSlot: slot,
        };
      }
    }

    // Both are one-time: check identical date
    if (newSlot.repeat === 'one-time' && slot.repeat === 'one-time') {
      if (newSlot.date && slot.date && newSlot.date === slot.date) {
        return {
          hasOverlap: true,
          message: `Slot overlaps with an existing one-time slot on ${slot.date} (${slot.startTime} - ${slot.endTime}).`,
          conflictingSlot: slot,
        };
      }
    }

    // New is weekly, existing is one-time
    if (newSlot.repeat === 'weekly' && slot.repeat === 'one-time' && slot.date) {
      const existingDay = getDayNameFromDate(slot.date);
      if ((newSlot.days || []).includes(existingDay)) {
        return {
          hasOverlap: true,
          message: `Slot overlaps with a one-time slot scheduled on ${slot.date} (${existingDay}, ${slot.startTime} - ${slot.endTime}).`,
          conflictingSlot: slot,
        };
      }
    }

    // New is one-time, existing is weekly
    if (newSlot.repeat === 'one-time' && slot.repeat === 'weekly' && newSlot.date) {
      const newDay = getDayNameFromDate(newSlot.date);
      if ((slot.days || []).includes(newDay)) {
        return {
          hasOverlap: true,
          message: `Slot overlaps with your weekly slot on ${newDay} (${slot.startTime} - ${slot.endTime}).`,
          conflictingSlot: slot,
        };
      }
    }
  }

  return { hasOverlap: false };
};
