import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { schedule, ScheduledTask } from 'node-cron';
import { ReservationsService } from './reservations.service';

@Injectable()
export class ReservationsScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly tasks: ScheduledTask[] = [];

  constructor(private readonly reservationsService: ReservationsService) {}

  onModuleInit() {
    this.tasks.push(
      schedule('5 0 * * *', () =>
        this.reservationsService.sendReminderBatch(24),
      ),
      schedule('0 * * * *', () =>
        this.reservationsService.sendReminderBatch(2),
      ),
    );
  }

  onModuleDestroy() {
    this.tasks.forEach((task) => task.stop());
  }
}
