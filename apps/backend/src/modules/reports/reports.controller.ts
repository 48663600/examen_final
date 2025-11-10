import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../constants/role.enum';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('occupancy/day')
  day(@Query('date') date: string) {
    return this.reportsService.dayOccupancy(date);
  }

  @Get('occupancy/week')
  week(@Query('start') start: string) {
    return this.reportsService.weekOccupancy(start);
  }

  @Get('loyalty/:customerId')
  loyalty(@Param('customerId') customerId: string) {
    return this.reportsService.loyalty(customerId);
  }
}
