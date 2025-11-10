import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';

dayjs.extend(isBetween as any);

export const toDate = (value: string | Date) => dayjs(value).toDate();

export const isValidReservationRange = (start: Date, end: Date) => {
  const diffMinutes = dayjs(end).diff(dayjs(start), 'minute');
  return (
    diffMinutes >= 60 &&
    diffMinutes % 15 === 0 &&
    dayjs(end).isAfter(dayjs(start))
  );
};

export const isSameDay = (date: Date, target: Date) =>
  dayjs(date).isSame(dayjs(target), 'day');

export const getWeekday = (date: Date) => dayjs(date).day();

export const toISODate = (date: Date) => dayjs(date).format('YYYY-MM-DD');
