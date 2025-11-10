import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import * as bcrypt from 'bcrypt';
import dayjs from 'dayjs';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { User } from '../src/entities/user.entity';
import { UserRole } from '../src/constants/role.enum';
import { BusinessHour } from '../src/entities/business-hour.entity';
import { TableEntity } from '../src/entities/table.entity';

describe('Reservations flow (e2e)', () => {
  let app: INestApplication;
  let httpServer: any;
  let token: string;
  let tableId: string;
  let customerId: string;
  let targetDate = dayjs()
    .add(1, 'day')
    .hour(18)
    .minute(0)
    .second(0)
    .millisecond(0);

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    httpServer = app.getHttpServer();

    const dataSource = app.get(DataSource);
    if (targetDate.day() === 1) {
      targetDate = targetDate.add(1, 'day');
    }
    await dataSource.synchronize(true);

    const businessHourRepo = dataSource.getRepository(BusinessHour);
    await businessHourRepo.save(
      Array.from({ length: 7 }).map((_, weekday) => ({
        weekday,
        open: weekday === 1 ? '00:00' : '12:00',
        close: weekday === 1 ? '00:00' : '22:00',
        isClosed: weekday === 1,
      })),
    );

    const tableRepo = dataSource.getRepository(TableEntity);
    const table = await tableRepo.save({
      number: 1,
      capacity: 4,
      location: 'Salón',
      isActive: true,
    });
    tableId = table.id;

    const userRepo = dataSource.getRepository(User);
    await userRepo.save({
      email: 'admin@test.com',
      password: await bcrypt.hash('secret123', 10),
      role: UserRole.ADMIN,
    });

    const login = await request(httpServer)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@test.com', password: 'secret123' });
    token = login.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates customer -> reservation -> rejects double booking -> returns day report', async () => {
    const customerRes = await request(httpServer)
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${token}`)
      .send({
        fullName: 'Cliente Test',
        email: 'cliente@test.com',
        phone: '+50240000000',
      })
      .expect(201);
    customerId = customerRes.body.id;

    const startsAt = targetDate.toISOString();
    const endsAt = targetDate.add(90, 'minute').toISOString();

    await request(httpServer)
      .post('/api/v1/reservations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customerId,
        tableId,
        startsAt,
        endsAt,
        partySize: 2,
        status: 'CONFIRMED',
      })
      .expect(201);

    await request(httpServer)
      .post('/api/v1/reservations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customerId,
        tableId,
        startsAt,
        endsAt,
        partySize: 2,
        status: 'CONFIRMED',
      })
      .expect(409);

    const reportRes = await request(httpServer)
      .get('/api/v1/reports/occupancy/day')
      .set('Authorization', `Bearer ${token}`)
      .query({ date: targetDate.format('YYYY-MM-DD') })
      .expect(200);

    expect(reportRes.body.reservedCount).toBeGreaterThanOrEqual(1);
  });
});
