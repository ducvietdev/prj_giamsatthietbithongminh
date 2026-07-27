import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Device } from '../devices/entities/device.entity';
import { Owner } from '../owners/entities/owner.entity';
import { Violation } from '../violations/entities/violation.entity';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Device, Owner, Violation])],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
