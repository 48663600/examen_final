import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { TableEntity } from '../../entities/table.entity';
import { Reservation } from '../../entities/reservation.entity';
import { BusinessHour } from '../../entities/business-hour.entity';
import { BlackoutDate } from '../../entities/blackout-date.entity';
import { AvailabilityQueryDto } from './dto/availability-query.dto';
import dayjs from 'dayjs';

@Injectable()
export class CalendarService {
  constructor(
    @InjectRepository(TableEntity)
    private readonly tablesRepository: Repository<TableEntity>,
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
    @InjectRepository(BusinessHour)
    private readonly businessHoursRepository: Repository<BusinessHour>,
    @InjectRepository(BlackoutDate)
    private readonly blackoutDatesRepository: Repository<BlackoutDate>,
  ) {}

  async getAvailability(query: AvailabilityQueryDto) {
    const date = dayjs(query.date);
    const from = dayjs(`${query.date}T${query.from}`);
    const to = dayjs(`${query.date}T${query.to}`);
    if (!to.isAfter(from)) {
      throw new UnprocessableEntityException('El rango debe ser valido');
    }

    const weekday = date.day();
    const businessHour = await this.businessHoursRepository.findOne({
      where: { weekday },
    });
    if (!businessHour || businessHour.isClosed) {
      throw new UnprocessableEntityException(
        'El restaurante esta cerrado ese dia',
      );
    }

    const blackout = await this.blackoutDatesRepository.findOne({
      where: { date: date.format('YYYY-MM-DD') },
    });
    if (blackout) {
      throw new UnprocessableEntityException('Fecha bloqueada');
    }

    const dayStart = date.startOf('day').toDate();
    const dayEnd = date.endOf('day').toDate();
    const dailyReservations = await this.reservationsRepository.find({
      where: { startsAt: Between(dayStart, dayEnd) },
      order: { startsAt: 'ASC' },
    });

    const tables = await this.tablesRepository.find({
      where: { isActive: true },
      order: { number: 'ASC' },
    });
    const availableTables = tables
      .filter((table) => table.capacity >= query.partySize)
      .filter(
        (table) =>
          !this.hasOverlap(
            dailyReservations,
            table.id,
            from.toDate(),
            to.toDate(),
          ),
      );

    const suggestedSlot = this.findSuggestion(
      tables,
      dailyReservations,
      query.partySize,
      from,
      to,
    );

    return {
      tables: availableTables,
      availableTables,
      blackout: null,
      requestedRange: { from: from.toISOString(), to: to.toISOString() },
      suggestedSlot,
      suggestedStart: suggestedSlot?.startsAt ?? null,
      reservations: dailyReservations,
    };
  }

  private hasOverlap(
    reservations: Reservation[],
    tableId: string,
    startsAt: Date,
    endsAt: Date,
  ) {
    return reservations.some(
      (res) =>
        res.table.id === tableId &&
        res.status !== 'CANCELLED' &&
        res.startsAt < endsAt &&
        res.endsAt > startsAt,
    );
  }

  private findSuggestion(
    tables: TableEntity[],
    reservations: Reservation[],
    partySize: number,
    from: dayjs.Dayjs,
    to: dayjs.Dayjs,
  ) {
    let cursor = from.clone();
    while (
      cursor.add(1, 'hour').isBefore(to) ||
      cursor.add(1, 'hour').isSame(to)
    ) {
      const slotStart = cursor.toDate();
      const slotEnd = cursor.add(1, 'hour').toDate();
      const table = tables.find(
        (tbl) =>
          tbl.capacity >= partySize &&
          !this.hasOverlap(reservations, tbl.id, slotStart, slotEnd),
      );
      if (table) {
        return {
          table,
          startsAt: slotStart,
          endsAt: slotEnd,
        };
      }
      cursor = cursor.add(15, 'minute');
    }
    return null;
  }
}
