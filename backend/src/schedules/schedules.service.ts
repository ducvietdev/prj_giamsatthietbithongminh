import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Schedule } from './entities/schedule.entity';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Injectable()
export class SchedulesService {
  constructor(
    @InjectRepository(Schedule) private readonly schedulesRepo: Repository<Schedule>,
  ) {}

  create(deviceId: number, dto: CreateScheduleDto) {
    return this.schedulesRepo.save(
      this.schedulesRepo.create({ ...dto, deviceId, dayOfWeek: dto.dayOfWeek ?? null }),
    );
  }

  findAllForDevice(deviceId: number) {
    return this.schedulesRepo.find({
      where: { deviceId },
      order: { dayOfWeek: 'ASC', startTime: 'ASC' },
    });
  }

  /** All schedules for a device, used by the violation-detection algorithm. */
  findAllForDeviceRaw(deviceId: number) {
    return this.schedulesRepo.find({ where: { deviceId } });
  }

  async findOne(id: number) {
    const schedule = await this.schedulesRepo.findOne({ where: { id } });
    if (!schedule) throw new NotFoundException('Schedule not found');
    return schedule;
  }

  async update(id: number, dto: UpdateScheduleDto) {
    const schedule = await this.findOne(id);
    Object.assign(schedule, dto);
    return this.schedulesRepo.save(schedule);
  }

  async remove(id: number) {
    const schedule = await this.findOne(id);
    await this.schedulesRepo.remove(schedule);
  }
}
