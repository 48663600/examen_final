import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TableEntity } from './table.entity';
import { Customer } from './customer.entity';
import { ReservationStatus } from '../constants/reservation-status.enum';

@Entity('reservations')
@Index(['table', 'startsAt'])
export class Reservation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => TableEntity, (table) => table.reservations, { eager: true })
  table!: TableEntity;

  @ManyToOne(() => Customer, (customer) => customer.reservations, {
    eager: true,
  })
  customer!: Customer;

  @Column({ type: 'timestamptz' })
  startsAt!: Date;

  @Column({ type: 'timestamptz' })
  endsAt!: Date;

  @Column({ type: 'int' })
  partySize!: number;

  @Column({
    type: 'enum',
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  status!: ReservationStatus;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
