import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('blackout_dates')
@Unique(['date'])
export class BlackoutDate {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'date' })
  date!: string;

  @Column({ type: 'varchar', length: 255 })
  reason!: string;
}
