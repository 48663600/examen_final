import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('business_hours')
@Unique(['weekday'])
export class BusinessHour {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  weekday!: number; // 0 (Sunday) - 6 (Saturday)

  @Column({ type: 'time' })
  open!: string;

  @Column({ type: 'time' })
  close!: string;

  @Column({ default: false })
  isClosed!: boolean;
}
