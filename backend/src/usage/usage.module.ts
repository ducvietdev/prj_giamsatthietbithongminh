import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsageSession } from './entities/usage-session.entity';
import { UsageService } from './usage.service';
import { UsageController } from './usage.controller';
import { SchedulesModule } from '../schedules/schedules.module';
import { ViolationsModule } from '../violations/violations.module';
import { DevicesModule } from '../devices/devices.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([UsageSession]),
    SchedulesModule,
    ViolationsModule,
    DevicesModule,
    AuthModule,
  ],
  providers: [UsageService],
  controllers: [UsageController],
})
export class UsageModule {}
