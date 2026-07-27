import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SchedulesService } from './schedules.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@UseGuards(JwtAuthGuard)
@Controller()
export class SchedulesController {
  constructor(private readonly schedulesService: SchedulesService) {}

  @Post('devices/:deviceId/schedules')
  create(
    @Param('deviceId', ParseIntPipe) deviceId: number,
    @Body() dto: CreateScheduleDto,
  ) {
    return this.schedulesService.create(deviceId, dto);
  }

  @Get('devices/:deviceId/schedules')
  findAllForDevice(@Param('deviceId', ParseIntPipe) deviceId: number) {
    return this.schedulesService.findAllForDevice(deviceId);
  }

  @Patch('schedules/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateScheduleDto) {
    return this.schedulesService.update(id, dto);
  }

  @Delete('schedules/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.schedulesService.remove(id);
  }
}
