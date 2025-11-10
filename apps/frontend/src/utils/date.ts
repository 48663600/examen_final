import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import isoWeek from 'dayjs/plugin/isoWeek';

dayjs.extend(isBetween);
dayjs.extend(isoWeek);

export const formatDate = (date: string | Date, format = 'DD/MM/YYYY') => dayjs(date).format(format);
export const formatTime = (date: string | Date, format = 'HH:mm') => dayjs(date).format(format);

export const getWeekRange = (date: string | Date) => {
  const d = dayjs(date);
  return {
    from: d.startOf('week').format('YYYY-MM-DD'),
    to: d.endOf('week').format('YYYY-MM-DD'),
  };
};

export const generateTimeSlots = (start = 10, end = 23) =>
  Array.from({ length: (end - start + 1) * 2 }, (_, idx) => {
    const hour = start + Math.floor(idx / 2);
    const minutes = idx % 2 === 0 ? '00' : '30';
    return `${hour.toString().padStart(2, '0')}:${minutes}`;
  });
