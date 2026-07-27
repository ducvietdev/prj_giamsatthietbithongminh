import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DeviceKeyGuard } from '../auth/guards/device-key.guard';
import { CurrentDevice } from '../auth/decorators/current-device.decorator';
import { Device } from '../devices/entities/device.entity';
import { DevicesService } from '../devices/devices.service';
import { SchedulesService } from '../schedules/schedules.service';
import { UsageService } from './usage.service';
import { CreateUsageSessionsDto } from './dto/create-usage-session.dto';

@Controller()
export class UsageController {
  constructor(
    private readonly usageService: UsageService,
    private readonly devicesService: DevicesService,
    private readonly schedulesService: SchedulesService,
  ) {}

  // ---- Mobile app facing (authenticated via x-device-uid / x-device-key) ----

  @UseGuards(DeviceKeyGuard)
  @Post('device/usage-sessions')
  async ingest(@CurrentDevice() device: Device, @Body() dto: CreateUsageSessionsDto) {
    await this.devicesService.touchLastSeen(device.id);
    return this.usageService.ingest(device, dto);
  }

  @UseGuards(DeviceKeyGuard)
  @Get('device/schedule')
  async mySchedule(@CurrentDevice() device: Device) {
    return this.schedulesService.findAllForDevice(device.id);
  }

  @UseGuards(DeviceKeyGuard)
  @Post('device/heartbeat')
  async heartbeat(@CurrentDevice() device: Device) {
    await this.devicesService.touchLastSeen(device.id);
    return { ok: true };
  }

  // ---- Admin web facing ----

  @UseGuards(JwtAuthGuard)
  @Get('devices/:deviceId/usage-sessions')
  findForDevice(
    @Param('deviceId', ParseIntPipe) deviceId: number,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.usageService.findForDevice(
      deviceId,
      from ? new Date(from) : undefined,
      to ? new Date(to) : undefined,
    );
  }
}
