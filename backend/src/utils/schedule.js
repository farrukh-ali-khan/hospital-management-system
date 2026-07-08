const DAY_CODES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const isWithinAvailability = (availability, date) => {
  if (!availability || !Array.isArray(availability) || availability.length === 0) {
    return true;
  }

  const dayCode = DAY_CODES[date.getDay()];
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const timeStr = `${hh}:${mm}`;

  return availability.some(
    (slot) => slot.day === dayCode && timeStr >= slot.start && timeStr <= slot.end
  );
};

module.exports = { isWithinAvailability, DAY_CODES };
