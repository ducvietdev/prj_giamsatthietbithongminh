import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsWhere, Repository } from 'typeorm';
import { Violation } from './entities/violation.entity';

export interface ViolationFilter {
  deviceId?: number;
  ownerId?: number;
  from?: Date;
  to?: Date;
  page?: number;
  limit?: number;
}

@Injectable()
export class ViolationsService {
  constructor(
    @InjectRepository(Violation) private readonly violationsRepo: Repository<Violation>,
  ) {}

  create(data: Partial<Violation>) {
    return this.violationsRepo.save(this.violationsRepo.create(data));
  }

  async findAll(filter: ViolationFilter) {
    const where: FindOptionsWhere<Violation> = {};
    if (filter.deviceId) where.deviceId = filter.deviceId;
    if (filter.ownerId) where.ownerId = filter.ownerId;
    if (filter.from && filter.to) where.startedAt = Between(filter.from, filter.to);

    const page = filter.page && filter.page > 0 ? filter.page : 1;
    const limit = filter.limit && filter.limit > 0 ? Math.min(filter.limit, 200) : 50;

    const [items, total] = await this.violationsRepo.findAndCount({
      where,
      relations: { device: { owner: true }, owner: true },
      order: { startedAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit };
  }

  async stats(filter: { from?: Date; to?: Date }) {
    const qb = this.violationsRepo
      .createQueryBuilder('v')
      .leftJoin('v.device', 'device')
      .select('device.id', 'deviceId')
      .addSelect('device.name', 'deviceName')
      .addSelect('COUNT(v.id)', 'violationCount')
      .addSelect('SUM(v.durationSeconds)', 'totalDurationSeconds')
      .groupBy('device.id')
      .addGroupBy('device.name')
      .orderBy('totalDurationSeconds', 'DESC');

    if (filter.from && filter.to) {
      qb.where('v.startedAt BETWEEN :from AND :to', { from: filter.from, to: filter.to });
    }

    return qb.getRawMany();
  }
}
