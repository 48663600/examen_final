import { Module } from '@nestjs/common';
import { ReservationsGateway } from './reservations.gateway';

@Module({
  providers: [ReservationsGateway],
  exports: [ReservationsGateway],
})
export class EventsModule {}
