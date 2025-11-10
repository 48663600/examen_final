import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Reservation } from './reservation.entity';

@Entity('tables')
export class TableEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  @Index({ unique: true })
  number!: number;

  @Column('int')
  capacity!: number;

  @Column({ length: 120 })
  location!: string;

  @Column({ default: true })
  isActive!: boolean;

  @OneToMany(() => Reservation, (reservation) => reservation.table)
  reservations!: Reservation[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
