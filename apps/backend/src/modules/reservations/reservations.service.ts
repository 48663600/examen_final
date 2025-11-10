import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  DataSource,
  EntityManager,
  FindOptionsWhere,
  QueryFailedError,
  Repository,
} from 'typeorm';
import { Reservation } from '../../entities/reservation.entity';
import { ReservationEvent } from '../../entities/reservation-event.entity';
import { TableEntity } from '../../entities/table.entity';
import { Customer } from '../../entities/customer.entity';
import { BusinessHour } from '../../entities/business-hour.entity';
import { BlackoutDate } from '../../entities/blackout-date.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { FilterReservationsDto } from './dto/filter-reservations.dto';
import { ReservationStatus } from '../../constants/reservation-status.enum';
import { ReservationEventType } from '../../constants/reservation-event-type.enum';
import { isValidReservationRange } from '../../common/utils/date.utils';
import dayjs from 'dayjs';
import { MailService } from '../mail/mail.service';
import { ReservationsGateway } from '../../gateways/reservations.gateway';
import { CancelReservationDto } from './dto/cancel-reservation.dto';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
    @InjectRepository(ReservationEvent)
    private readonly reservationEventsRepository: Repository<ReservationEvent>,
    @InjectRepository(TableEntity)
    private readonly tablesRepository: Repository<TableEntity>,
    @InjectRepository(Customer)
    private readonly customersRepository: Repository<Customer>,
    @InjectRepository(BusinessHour)
    private readonly businessHoursRepository: Repository<BusinessHour>,
    @InjectRepository(BlackoutDate)
    private readonly blackoutDatesRepository: Repository<BlackoutDate>,
    private readonly dataSource: DataSource,
    private readonly mailService: MailService,
    private readonly gateway: ReservationsGateway,
  ) {}

  async findAll(filters: FilterReservationsDto) {
    const where: FindOptionsWhere<Reservation> = {};
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.tableId) {
      where.table = { id: filters.tableId } as any;
    }
    if (filters.customerId) {
      where.customer = { id: filters.customerId } as any;
    }
    if (filters.from && filters.to) {
      where.startsAt = Between(new Date(filters.from), new Date(filters.to));
    }
    return this.reservationsRepository.find({
      where,
      order: { startsAt: 'ASC' },
    });
  }

  findToday() {
    const start = dayjs().startOf('day').toDate();
    const end = dayjs().endOf('day').toDate();
    return this.reservationsRepository.find({
      where: { startsAt: Between(start, end) },
      order: { startsAt: 'ASC' },
    });
  }

  async findOne(id: string) {
    const reservation = await this.reservationsRepository.findOne({
      where: { id },
    });
    if (!reservation) {
      throw new NotFoundException('Reserva no encontrada');
    }
    return reservation;
  }

  async create(dto: CreateReservationDto) {
    const saved = await this.dataSource.transaction(async (manager) => {
      const table = await manager.findOne(TableEntity, {
        where: { id: dto.tableId },
      });
      if (!table || !table.isActive) {
        throw new BadRequestException('Mesa invalida o inactiva');
      }

      const { startsAt, endsAt } = this.parseDates(dto.startsAt, dto.endsAt);
      this.validateRange(startsAt, endsAt);
      await this.ensureBusinessRules(table, dto.partySize, startsAt, endsAt);
      await this.ensureAvailability(
        table.id,
        startsAt,
        endsAt,
        null,
        manager.getRepository(Reservation),
      );

      const customer = await this.resolveCustomer(
        dto,
        manager.getRepository(Customer),
      );

      const reservation = manager.getRepository(Reservation).create({
        table,
        customer,
        startsAt,
        endsAt,
        partySize: dto.partySize,
        notes: dto.notes,
        status: dto.status ?? ReservationStatus.PENDING,
      });
      const created = await manager
        .getRepository(Reservation)
        .save(reservation);
      await this.logEvent(created, ReservationEventType.CREATED, manager);

      if (created.status === ReservationStatus.CONFIRMED) {
        await manager
          .getRepository(Customer)
          .increment({ id: customer.id }, 'points', 1);
        await this.logEvent(created, ReservationEventType.CONFIRMED, manager);
      }

      return created;
    });

    if (saved.status === ReservationStatus.CONFIRMED) {
      await this.mailService.sendReservationConfirmation(saved);
    }
    this.gateway.emitReservationCreated(saved);
    return saved;
  }

  async update(id: string, dto: UpdateReservationDto) {
    const saved = await this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Reservation);
      const reservation = await repository.findOne({ where: { id } });
      if (!reservation) {
        throw new NotFoundException('Reserva no encontrada');
      }

      const table = dto.tableId
        ? await manager.findOne(TableEntity, { where: { id: dto.tableId } })
        : reservation.table;
      if (!table) {
        throw new BadRequestException('Mesa invalida');
      }

      const startsAt = dto.startsAt
        ? new Date(dto.startsAt)
        : reservation.startsAt;
      const endsAt = dto.endsAt ? new Date(dto.endsAt) : reservation.endsAt;
      const partySize = dto.partySize ?? reservation.partySize;

      this.validateRange(startsAt, endsAt);
      await this.ensureBusinessRules(table, partySize, startsAt, endsAt);
      await this.ensureAvailability(
        table.id,
        startsAt,
        endsAt,
        reservation.id,
        manager.getRepository(Reservation),
      );

      const previousStatus = reservation.status;

      Object.assign(reservation, {
        table,
        startsAt,
        endsAt,
        partySize,
        notes: dto.notes ?? reservation.notes,
        status: dto.status ?? reservation.status,
      });
      const updated = await repository.save(reservation);
      await this.logEvent(updated, ReservationEventType.UPDATED, manager);

      if (
        previousStatus !== ReservationStatus.CONFIRMED &&
        updated.status === ReservationStatus.CONFIRMED
      ) {
        await manager
          .getRepository(Customer)
          .increment({ id: updated.customer.id }, 'points', 1);
        await this.logEvent(updated, ReservationEventType.CONFIRMED, manager);
      }

      if (
        updated.status === ReservationStatus.CANCELLED &&
        previousStatus !== ReservationStatus.CANCELLED
      ) {
        await this.logEvent(updated, ReservationEventType.CANCELLED, manager);
      }

      return updated;
    });

    if (saved.status === ReservationStatus.CONFIRMED) {
      await this.mailService.sendReservationConfirmation(saved);
    }
    this.gateway.emitReservationUpdated(saved);
    return saved;
  }

  async cancel(id: string, dto: CancelReservationDto) {
    const saved = await this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Reservation);
      const reservation = await repository.findOne({ where: { id } });
      if (!reservation) {
        throw new NotFoundException('Reserva no encontrada');
      }
      if (reservation.status === ReservationStatus.CANCELLED) {
        return reservation;
      }
      reservation.status = ReservationStatus.CANCELLED;
      reservation.notes = dto.reason ?? reservation.notes;
      const cancelled = await repository.save(reservation);
      await this.logEvent(cancelled, ReservationEventType.CANCELLED, manager, {
        reason: dto.reason,
      });
      return cancelled;
    });

    await this.mailService.sendReservationCancellation(saved);
    this.gateway.emitReservationCancelled(saved);
    return saved;
  }

  private parseDates(startsAt: string, endsAt: string) {
    return { startsAt: new Date(startsAt), endsAt: new Date(endsAt) };
  }

  private validateRange(startsAt: Date, endsAt: Date) {
    if (!isValidReservationRange(startsAt, endsAt)) {
      throw new BadRequestException(
        'Rango de reserva invalido. Debe ser >=60m y multiplo de 15m.',
      );
    }
  }

  private async ensureBusinessRules(
    table: TableEntity,
    partySize: number,
    startsAt: Date,
    endsAt: Date,
  ) {
    if (partySize > table.capacity) {
      throw new UnprocessableEntityException(
        'La mesa no soporta esa cantidad de personas',
      );
    }

    const weekday = dayjs(startsAt).day();
    const businessHour = await this.businessHoursRepository.findOne({
      where: { weekday },
    });
    if (!businessHour || businessHour.isClosed) {
      throw new UnprocessableEntityException(
        'El restaurante esta cerrado ese dia',
      );
    }

    const open = dayjs(
      `${dayjs(startsAt).format('YYYY-MM-DD')}T${businessHour.open}`,
    );
    const close = dayjs(
      `${dayjs(startsAt).format('YYYY-MM-DD')}T${businessHour.close}`,
    );
    if (dayjs(startsAt).isBefore(open) || dayjs(endsAt).isAfter(close)) {
      throw new UnprocessableEntityException(
        'La reserva esta fuera del horario laboral',
      );
    }

    const blackout = await this.blackoutDatesRepository.findOne({
      where: { date: dayjs(startsAt).format('YYYY-MM-DD') },
    });
    if (blackout) {
      throw new UnprocessableEntityException('La fecha esta bloqueada');
    }
  }

  private async ensureAvailability(
    tableId: string,
    startsAt: Date,
    endsAt: Date,
    reservationId: string | null,
    repository: Repository<Reservation>,
  ) {
    const overlap = await repository
      .createQueryBuilder('reservation')
      .setLock('pessimistic_write')
      .where('reservation.tableId = :tableId', { tableId })
      .andWhere('reservation.status != :cancelled', {
        cancelled: ReservationStatus.CANCELLED,
      })
      .andWhere(reservationId ? 'reservation.id != :reservationId' : '1=1', {
        reservationId,
      })
      .andWhere(
        'reservation.startsAt < :endsAt AND reservation.endsAt > :startsAt',
        { startsAt, endsAt },
      )
      .getOne();

    if (overlap) {
      throw new ConflictException('La mesa ya esta reservada en ese horario');
    }
  }

  private async resolveCustomer(
    dto: CreateReservationDto,
    repository: Repository<Customer>,
  ): Promise<Customer> {
    if (dto.customerId) {
      const customer = await repository.findOne({
        where: { id: dto.customerId },
      });
      if (!customer) {
        throw new BadRequestException('Cliente invalido');
      }
      return customer;
    }
    if (!dto.newCustomer) {
      throw new BadRequestException('Debe seleccionar o crear un cliente');
    }
    const existingCustomer = await repository.findOne({
      where: [
        { email: dto.newCustomer.email },
        { phone: dto.newCustomer.phone },
      ],
    });
    if (existingCustomer) {
      throw new ConflictException(
        'Ya existe un cliente con ese correo o teléfono',
      );
    }

    const newCustomer = repository.create(dto.newCustomer);
    try {
      return await repository.save(newCustomer);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError?.code === '23505' || (error as any).code === '23505')
      ) {
        throw new ConflictException(
          'Ya existe un cliente con ese correo o teléfono',
        );
      }
      throw error;
    }
  }

  private async logEvent(
    reservation: Reservation,
    type: ReservationEventType,
    manager: EntityManager = this.reservationEventsRepository.manager,
    payload: Record<string, unknown> = {},
  ) {
    await manager.getRepository(ReservationEvent).save({
      reservation,
      type,
      payload: { ...payload, status: reservation.status },
    });
  }

  async sendReminderBatch(hoursBefore: number) {
    const target = dayjs().add(hoursBefore, 'hour');
    const from = target.subtract(15, 'minute').toDate();
    const to = target.add(15, 'minute').toDate();
    const reservations = await this.reservationsRepository.find({
      where: {
        status: ReservationStatus.CONFIRMED,
        startsAt: Between(from, to),
      },
    });
    for (const reservation of reservations) {
      await this.mailService.sendReservationReminder(reservation, hoursBefore);
    }
  }
}
