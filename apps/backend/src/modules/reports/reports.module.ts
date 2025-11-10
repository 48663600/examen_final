import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from '../../entities/reservation.entity';
import { TableEntity } from '../../entities/table.entity';
import { Customer } from '../../entities/customer.entity';
import { CustomersModule } from '../customers/customers.module';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Reservation, TableEntity, Customer]),
    CustomersModule,
  ],
  providers: [ReportsService, RolesGuard],
  controllers: [ReportsController],
})
export class ReportsModule {}
