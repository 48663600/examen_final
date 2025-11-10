import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from '../../entities/reservation.entity';
import { ReservationEvent } from '../../entities/reservation-event.entity';
import { TableEntity } from '../../entities/table.entity';
import { Customer } from '../../entities/customer.entity';
import { BusinessHour } from '../../entities/business-hour.entity';
import { BlackoutDate } from '../../entities/blackout-date.entity';
import { ReservationsService } from './reservations.service';
import { ReservationsController } from './reservations.controller';
import { MailModule } from '../mail/mail.module';
import { EventsModule } from '../../gateways/events.module';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ReservationsScheduler } from './reservations.scheduler';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Reservation,
      ReservationEvent,
      TableEntity,
      Customer,
      BusinessHour,
      BlackoutDate,
    ]),
    MailModule,
    EventsModule,
  ],
  providers: [ReservationsService, ReservationsScheduler, RolesGuard],
  controllers: [ReservationsController],
  exports: [ReservationsService],
})
export class ReservationsModule {}
