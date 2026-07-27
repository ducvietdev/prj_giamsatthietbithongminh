import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration from './config/configuration';
import { User } from './users/entities/user.entity';
import { Owner } from './owners/entities/owner.entity';
import { Device } from './devices/entities/device.entity';
import { Schedule } from './schedules/entities/schedule.entity';
import { UsageSession } from './usage/entities/usage-session.entity';
import { Violation } from './violations/entities/violation.entity';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { OwnersModule } from './owners/owners.module';
import { DevicesModule } from './devices/devices.module';
import { SchedulesModule } from './schedules/schedules.module';
import { UsageModule } from './usage/usage.module';
import { ViolationsModule } from './violations/violations.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('db.host'),
        port: config.get<number>('db.port'),
        username: config.get<string>('db.username'),
        password: config.get<string>('db.password'),
        database: config.get<string>('db.database'),
        entities: [User, Owner, Device, Schedule, UsageSession, Violation],
        // MVP: auto-sync schema. Switch to migrations before production use.
        synchronize: true,
      }),
    }),
    UsersModule,
    AuthModule,
    OwnersModule,
    DevicesModule,
    SchedulesModule,
    UsageModule,
    ViolationsModule,
    DashboardModule,
  ],
})
export class AppModule {}
