import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { Device, DeviceStatus } from '../devices/entities/device.entity';
import { Owner } from '../owners/entities/owner.entity';
import { Violation } from '../violations/entities/violation.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Device) private readonly devicesRepo: Repository<Device>,
    @InjectRepository(Owner) private readonly ownersRepo: Repository<Owner>,
    @InjectRepository(Violation) private readonly violationsRepo: Repository<Violation>,
  ) {}

  async summary() {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [totalDevices, activeDevices, onlineDevices, totalOwners] = await Promise.all([
      this.devicesRepo.count(),
      this.devicesRepo.count({ where: { status: DeviceStatus.ACTIVE } }),
      this.devicesRepo.count({ where: { lastSeenAt: MoreThanOrEqual(oneDayAgo) } }),
      this.ownersRepo.count(),
    ]);

    const [violationsTodayCount, violationsTodayDuration] = await this.violationSums(startOfToday, now);
    const [violationsWeekCount, violationsWeekDuration] = await this.violationSums(sevenDaysAgo, now);

    const topDevices = await this.violationsRepo
      .createQueryBuilder('v')
      .leftJoin('v.device', 'device')
      .leftJoin('device.owner', 'owner')
      .select('device.id', 'deviceId')
      .addSelect('device.name', 'deviceName')
      .addSelect('owner.fullName', 'ownerName')
      .addSelect('COUNT(v.id)', 'violationCount')
      .addSelect('SUM(v.durationSeconds)', 'totalDurationSeconds')
      .where('v.startedAt >= :from', { from: sevenDaysAgo })
      .groupBy('device.id')
      .addGroupBy('device.name')
      .addGroupBy('owner.fullName')
      .orderBy('totalDurationSeconds', 'DESC')
      .limit(5)
      .getRawMany();

    return {
      totalDevices,
      activeDevices,
      onlineDevices,
      totalOwners,
      violationsToday: { count: violationsTodayCount, durationSeconds: violationsTodayDuration },
      violationsThisWeek: { count: violationsWeekCount, durationSeconds: violationsWeekDuration },
      topViolatingDevices: topDevices,
    };
  }

  private async violationSums(from: Date, to: Date): Promise<[number, number]> {
    const result = await this.violationsRepo
      .createQueryBuilder('v')
      .select('COUNT(v.id)', 'count')
      .addSelect('COALESCE(SUM(v.durationSeconds), 0)', 'duration')
      .where('v.startedAt BETWEEN :from AND :to', { from, to })
      .getRawOne<{ count: string; duration: string }>();

    return [Number(result?.count ?? 0), Number(result?.duration ?? 0)];
  }
}
