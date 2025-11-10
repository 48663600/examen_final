import 'reflect-metadata';
import { AppDataSource } from './data-source';
import { TableEntity } from '../entities/table.entity';
import { BusinessHour } from '../entities/business-hour.entity';
import { BlackoutDate } from '../entities/blackout-date.entity';
import { Customer } from '../entities/customer.entity';
import { Reservation } from '../entities/reservation.entity';
import { ReservationStatus } from '../constants/reservation-status.enum';
import { User } from '../entities/user.entity';
import { ReservationEvent } from '../entities/reservation-event.entity';
import { UserRole } from '../constants/role.enum';
import * as bcrypt from 'bcrypt';

async function seed() {
  await AppDataSource.initialize();
  await AppDataSource.synchronize(true);
  const manager = AppDataSource.manager;

  const tables = await manager.save(
    TableEntity,
    Array.from({ length: 15 }).map((_, index) => ({
      number: index + 1,
      capacity: [2, 4, 6, 8][index % 4],
      location: ['Terraza', 'Salon', 'Ventana'][index % 3],
      isActive: true,
    })),
  );

  const businessHours = [];
  for (let weekday = 0; weekday < 7; weekday += 1) {
    businessHours.push({
      weekday,
      open: weekday === 1 ? '00:00' : '12:00',
      close: weekday === 1 ? '00:00' : '22:00',
      isClosed: weekday === 1,
    });
  }
  await manager.save(BusinessHour, businessHours);

  await manager.save(BlackoutDate, [
    { date: '2025-12-24', reason: 'Cena privada' },
  ]);

  const customers = await manager.save(
    Customer,
    Array.from({ length: 20 }).map((_, index) => ({
      fullName: `Cliente ${index + 1}`,
      email: `cliente${index + 1}@demo.com`,
      phone: '+502400000' + (index + 1).toString().padStart(2, '0'),
      points: Math.floor(Math.random() * 10),
    })),
  );

  const now = new Date();
  await manager.save(
    Reservation,
    Array.from({ length: 10 }).map((_, index) => {
      const startsAt = new Date(now.getTime() + index * 3600 * 1000);
      const endsAt = new Date(startsAt.getTime() + 90 * 60 * 1000);
      return {
        table: tables[index % tables.length],
        customer: customers[index % customers.length],
        startsAt,
        endsAt,
        partySize: [2, 4, 6][index % 3],
        status: ReservationStatus.CONFIRMED,
      };
    }),
  );

  await manager.save(User, {
    email: 'admin@demo.com',
    password: await bcrypt.hash('admin123', 10),
    role: UserRole.ADMIN,
  });

  await AppDataSource.destroy();
  console.log('Seed data loaded');
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
