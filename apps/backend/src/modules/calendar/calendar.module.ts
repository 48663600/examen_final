import { Module } from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { CalendarController } from './calendar.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableEntity } from '../../entities/table.entity';
import { Reservation } from '../../entities/reservation.entity';
import { BusinessHour } from '../../entities/business-hour.entity';
import { BlackoutDate } from '../../entities/blackout-date.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TableEntity,
      Reservation,
      BusinessHour,
      BlackoutDate,
    ]),
  ],
  providers: [CalendarService],
  controllers: [CalendarController],
})
export class CalendarModule {}
