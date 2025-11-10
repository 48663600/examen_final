export enum ReservationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  SEATED = 'SEATED',
  NO_SHOW = 'NO_SHOW',
}

export type Table = {
  id: string;
  number: number;
  capacity: number;
  location: string;
  isActive: boolean;
};

export type Customer = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  points: number;
};

export type Reservation = {
  id: string;
  table: Table;
  customer: Customer;
  startsAt: string;
  endsAt: string;
  partySize: number;
  status: ReservationStatus;
  notes?: string;
};

export type AvailabilityResponse = {
  tables: Table[];
  availableTables?: Table[];
  suggestedStart?: string;
  suggestedSlot?: {
    table: Table;
    startsAt: string;
    endsAt: string;
  } | null;
};

export type OccupancyDay = {
  date: string;
  totalTables: number;
  reservedCount: number;
  occupancyPercent: number;
  byHour: { hour: number; count: number }[];
};

export type OccupancyWeek = {
  start: string;
  days: OccupancyDay[];
  weeklyOccupancyPercent: number;
};

export type LoyaltyReport = {
  customer: Customer;
  totalPoints: number;
  lastReservations: Reservation[];
};

export type CustomerHistory = {
  customer: Customer;
  points: number;
  reservations: Reservation[];
};
