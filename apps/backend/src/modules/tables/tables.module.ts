import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableEntity } from '../../entities/table.entity';
import { TablesService } from './tables.service';
import { TablesController } from './tables.controller';
import { EventsModule } from '../../gateways/events.module';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [TypeOrmModule.forFeature([TableEntity]), EventsModule],
  providers: [TablesService, RolesGuard],
  controllers: [TablesController],
  exports: [TablesService],
})
export class TablesModule {}
