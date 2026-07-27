import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Device } from '../devices/entities/device.entity';
import { SchedulesService } from '../schedules/schedules.service';
import { ViolationsService } from '../violations/violations.service';
import {
  MinuteRange,
  subtractAllowed,
  timeStringToMinutes,
} from '../common/utils/time-range.util';
import { getUtcOffsetMinutes, localMsToUtcDate, utcDateToLocalMs } from '../common/utils/timezone.util';
import { CreateUsageSessionsDto, UsageSessionItemDto } from './dto/create-usage-session.dto';
import { UsageSession } from './entities/usage-session.entity';

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_VIOLATION_SECONDS = 30;

@Injectable()
export class UsageService {
  constructor(
    @InjectRepository(UsageSession)
    private readonly usageRepo: Repository<UsageSession>,
    private readonly schedulesService: SchedulesService,
    private readonly violationsService: ViolationsService,
  ) {}

  async ingest(device: Device, dto: CreateUsageSessionsDto) {
    const schedules = await this.schedulesService.findAllForDeviceRaw(device.id);
    const allowedByDay = this.buildAllowedByDay(schedules);
    const restricted = schedules.length > 0;

    const createdSessions: UsageSession[] = [];
    const createdViolations: { startedAt: Date; endedAt: Date; durationSeconds: number }[] = [];

    for (const item of dto.sessions) {
      const session = await this.usageRepo.save(
        this.usageRepo.create({
          deviceId: device.id,
          appPackage: item.appPackage ?? null,
          appName: item.appName ?? null,
          startedAt: new Date(item.startedAt),
          endedAt: new Date(item.endedAt),
          durationSeconds: item.durationSeconds,
        }),
      );
      createdSessions.push(session);

      if (!restricted) continue;

      const segments = this.computeViolationSegments(item, device.timezone, allowedByDay);
      for (const seg of segments) {
        if (seg.durationSeconds < MIN_VIOLATION_SECONDS) continue;
        await this.violationsService.create({
          deviceId: device.id,
          ownerId: device.ownerId,
          usageSessionId: session.id,
          startedAt: seg.startedAt,
          endedAt: seg.endedAt,
          durationSeconds: seg.durationSeconds,
        });
        createdViolations.push(seg);
      }
    }

    return {
      sessionsCreated: createdSessions.length,
      violationsCreated: createdViolations.length,
    };
  }

  private buildAllowedByDay(
    schedules: { dayOfWeek: number | null; startTime: string; endTime: string }[],
  ): Map<number, MinuteRange[]> {
    const map = new Map<number, MinuteRange[]>();
    for (let d = 0; d < 7; d++) map.set(d, []);

    for (const s of schedules) {
      const range: MinuteRange = {
        start: timeStringToMinutes(s.startTime),
        end: timeStringToMinutes(s.endTime),
      };
      if (s.dayOfWeek === null) {
        for (let d = 0; d < 7; d++) map.get(d)!.push(range);
      } else {
        map.get(s.dayOfWeek)!.push(range);
      }
    }
    return map;
  }

  /**
   * Splits a usage session by local calendar day (in the device's
   * timezone) and returns the sub-ranges that fall outside the
   * allowed schedule windows for each day, as real UTC Date ranges.
   */
  private computeViolationSegments(
    item: Pick<UsageSessionItemDto, 'startedAt' | 'endedAt'>,
    timezone: string,
    allowedByDay: Map<number, MinuteRange[]>,
  ): { startedAt: Date; endedAt: Date; durationSeconds: number }[] {
    const startedAt = new Date(item.startedAt);
    const endedAt = new Date(item.endedAt);
    const offsetMinutes = getUtcOffsetMinutes(startedAt, timezone);

    const localStartMs = utcDateToLocalMs(startedAt, offsetMinutes);
    const localEndMs = utcDateToLocalMs(endedAt, offsetMinutes);

    const results: { startedAt: Date; endedAt: Date; durationSeconds: number }[] = [];
    let cursor = localStartMs;

    while (cursor < localEndMs) {
      const dayStart = Math.floor(cursor / DAY_MS) * DAY_MS;
      const nextDayStart = dayStart + DAY_MS;
      const segmentEndLocalMs = Math.min(localEndMs, nextDayStart);

      const startMinutes = Math.floor((cursor - dayStart) / 60000);
      const endMinutes = Math.ceil((segmentEndLocalMs - dayStart) / 60000);
      const dayOfWeek = new Date(dayStart).getUTCDay();
      const allowed = allowedByDay.get(dayOfWeek) ?? [];

      const leftover = subtractAllowed({ start: startMinutes, end: endMinutes }, allowed);
      for (const r of leftover) {
        const segStartLocalMs = dayStart + r.start * 60000;
        const segEndLocalMs = dayStart + r.end * 60000;
        const segStartUtc = localMsToUtcDate(segStartLocalMs, offsetMinutes);
        const segEndUtc = localMsToUtcDate(segEndLocalMs, offsetMinutes);
        results.push({
          startedAt: segStartUtc,
          endedAt: segEndUtc,
          durationSeconds: Math.round((segEndUtc.getTime() - segStartUtc.getTime()) / 1000),
        });
      }

      cursor = segmentEndLocalMs;
    }

    return results;
  }

  findForDevice(deviceId: number, from?: Date, to?: Date) {
    return this.usageRepo.find({
      where: {
        deviceId,
        ...(from && to ? { startedAt: Between(from, to) } : {}),
      },
      order: { startedAt: 'DESC' },
      take: 500,
    });
  }
}
