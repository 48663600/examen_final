import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Reservation } from './reservation.entity';
import { ReservationEventType } from '../constants/reservation-event-type.enum';

@Entity('reservation_events')
export class ReservationEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Reservation, { onDelete: 'CASCADE' })
  reservation!: Reservation;

  @Column({ type: 'enum', enum: ReservationEventType })
  type!: ReservationEventType;

  @Column({ type: 'jsonb' })
  payload!: Record<string, unknown>;

  @CreateDateColumn({ type: 'timestamptz' })
  at!: Date;
}
