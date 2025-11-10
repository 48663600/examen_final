import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from '../../entities/customer.entity';
import { Reservation } from '../../entities/reservation.entity';
import { CustomersService } from './customers.service';
import { CustomersController } from './customers.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Customer, Reservation])],
  providers: [CustomersService, RolesGuard],
  controllers: [CustomersController],
  exports: [CustomersService],
})
export class CustomersModule {}
