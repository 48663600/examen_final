import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Reservation } from '../../entities/reservation.entity';
import { TableEntity } from '../../entities/table.entity';
import dayjs from 'dayjs';
import { ReservationStatus } from '../../constants/reservation-status.enum';
import { CustomersService } from '../customers/customers.service';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
    @InjectRepository(TableEntity)
    private readonly tablesRepository: Repository<TableEntity>,
    private readonly customersService: CustomersService,
  ) {}

  async dayOccupancy(date: string) {
    const target = dayjs(date);
    const start = target.startOf('day').toDate();
    const end = target.endOf('day').toDate();
    const reservations = await this.reservationsRepository.find({
      where: { startsAt: Between(start, end) },
    });
    const totalTables = await this.tablesRepository.count({
      where: { isActive: true },
    });
    const reservedCount = reservations.filter(
      (res) => res.status !== ReservationStatus.CANCELLED,
    ).length;
    const byHour = this.groupByHour(reservations);
    return {
      date,
      totalTables,
      reservedCount,
      occupancyPercent:
        totalTables === 0
          ? 0
          : Number(((reservedCount / totalTables) * 100).toFixed(2)),
      byHour,
    };
  }

  async weekOccupancy(startDate: string) {
    const start = dayjs(startDate).startOf('day');
    const days = [];
    for (let i = 0; i < 7; i += 1) {
      const date = start.add(i, 'day');
      days.push(await this.dayOccupancy(date.format('YYYY-MM-DD')));
    }
    const totals = days.reduce(
      (acc, day) => {
        acc.reserved += day.reservedCount;
        acc.tables = Math.max(acc.tables, day.totalTables);
        return acc;
      },
      { reserved: 0, tables: 0 },
    );
    return {
      start: start.format('YYYY-MM-DD'),
      days,
      weeklyOccupancyPercent:
        totals.tables === 0
          ? 0
          : Number(
              ((totals.reserved / (totals.tables * days.length)) * 100).toFixed(
                2,
              ),
            ),
    };
  }

  loyalty(customerId: string) {
    return this.customersService.loyaltyReport(customerId);
  }

  private groupByHour(reservations: Reservation[]) {
    const bucket = new Map<number, number>();
    for (const reservation of reservations) {
      if (reservation.status === ReservationStatus.CANCELLED) continue;
      const hour = dayjs(reservation.startsAt).hour();
      bucket.set(hour, (bucket.get(hour) ?? 0) + 1);
    }
    return Array.from(bucket.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([hour, count]) => ({ hour, count }));
  }
}
