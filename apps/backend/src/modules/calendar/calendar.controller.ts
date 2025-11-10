import { Controller, Get, Query } from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { AvailabilityQueryDto } from './dto/availability-query.dto';

@Controller('availability')
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get()
  findAvailability(@Query() query: AvailabilityQueryDto) {
    return this.calendarService.getAvailability(query);
  }
}
