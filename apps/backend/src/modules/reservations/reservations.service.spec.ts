import dayjs from 'dayjs';
import { DataSource, Repository } from 'typeorm';
import { ReservationsService } from './reservations.service';
import { Reservation } from '../../entities/reservation.entity';
import { ReservationEvent } from '../../entities/reservation-event.entity';
import { TableEntity } from '../../entities/table.entity';
import { Customer } from '../../entities/customer.entity';
import { BusinessHour } from '../../entities/business-hour.entity';
import { BlackoutDate } from '../../entities/blackout-date.entity';
import { MailService } from '../mail/mail.service';
import { ReservationsGateway } from '../../gateways/reservations.gateway';
import { ReservationStatus } from '../../constants/reservation-status.enum';

const mockRepo = <T>() =>
  ({
    findOne: jest.fn(),
    find: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    createQueryBuilder: jest.fn(),
  }) as unknown as Repository<T>;

const mockDataSource = () =>
  ({
    transaction: jest
      .fn()
      .mockImplementation((work: any) =>
        work({ getRepository: () => mockRepo<Reservation>() }),
      ),
  }) as unknown as DataSource;

const mockMailService = () =>
  ({
    sendReservationConfirmation: jest.fn(),
    sendReservationCancellation: jest.fn(),
    sendReservationReminder: jest.fn(),
  }) as unknown as MailService;

const mockGateway = () =>
  ({
    emitReservationCreated: jest.fn(),
    emitReservationUpdated: jest.fn(),
    emitReservationCancelled: jest.fn(),
  }) as unknown as ReservationsGateway;

describe('ReservationsService business rules', () => {
  let service: ReservationsService;
  let table: TableEntity;
  let businessHoursRepository: Repository<BusinessHour>;
  let blackoutDatesRepository: Repository<BlackoutDate>;

  beforeEach(() => {
    jest.useFakeTimers();
    const reservationsRepository = mockRepo<Reservation>();
    const reservationEventsRepository = mockRepo<ReservationEvent>();
    const tablesRepository = mockRepo<TableEntity>();
    const customersRepository = mockRepo<Customer>();
    businessHoursRepository = mockRepo<BusinessHour>();
    blackoutDatesRepository = mockRepo<BlackoutDate>();
    service = new ReservationsService(
      reservationsRepository,
      reservationEventsRepository,
      tablesRepository,
      customersRepository,
      businessHoursRepository,
      blackoutDatesRepository,
      mockDataSource(),
      mockMailService(),
      mockGateway(),
    );
    table = {
      id: 'table-1',
      capacity: 4,
    } as TableEntity;
    (businessHoursRepository.findOne as jest.Mock).mockResolvedValue({
      weekday: dayjs().day(),
      open: '12:00',
      close: '22:00',
      isClosed: false,
    });
    (blackoutDatesRepository.findOne as jest.Mock).mockResolvedValue(null);
  });

  it('rejects party size over capacity', async () => {
    await expect(
      (service as any).ensureBusinessRules(
        table,
        6,
        new Date(),
        dayjs().add(90, 'minute').toDate(),
      ),
    ).rejects.toThrow('La mesa no soporta');
  });

  it('rejects reservations outside business hours', async () => {
    (businessHoursRepository.findOne as jest.Mock).mockResolvedValue({
      weekday: dayjs().day(),
      open: '18:00',
      close: '22:00',
      isClosed: false,
    });
    await expect(
      (service as any).ensureBusinessRules(
        table,
        2,
        dayjs().hour(12).toDate(),
        dayjs().hour(13).toDate(),
      ),
    ).rejects.toThrow('fuera del horario');
  });

  it('rejects blackout dates', async () => {
    (blackoutDatesRepository.findOne as jest.Mock).mockResolvedValue({
      id: 'blk',
      date: dayjs().format('YYYY-MM-DD'),
    });
    await expect(
      (service as any).ensureBusinessRules(
        table,
        2,
        new Date(),
        dayjs().add(1, 'hour').toDate(),
      ),
    ).rejects.toThrow('fecha esta bloqueada');
  });

  it('detects overlapping reservations', async () => {
    const repo = mockRepo<Reservation>();
    const qb = {
      setLock: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue({
        id: 'existing',
        status: ReservationStatus.CONFIRMED,
      }),
    };
    (repo.createQueryBuilder as jest.Mock).mockReturnValue(qb);
    await expect(
      (service as any).ensureAvailability(
        'table-1',
        dayjs().toDate(),
        dayjs().add(90, 'minute').toDate(),
        null,
        repo,
      ),
    ).rejects.toThrow('ya esta reservada');
  });
});
