import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Device } from '../../devices/entities/device.entity';

/**
 * Represents an ALLOWED usage window. Any device usage that falls
 * outside of the union of a device's schedules for a given day is
 * flagged as a violation (see UsageService).
 *
 * If a device has zero Schedule rows in total, it is treated as
 * unrestricted (monitoring not configured yet). Once at least one
 * Schedule row exists, any day-of-week with no matching row is fully
 * disallowed.
 */
@Entity('schedules')
export class Schedule {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Device, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'deviceId' })
  device: Device;

  @Column()
  deviceId: number;

  /** 0 = Sunday ... 6 = Saturday. Null = applies every day of the week. */
  @Column({ type: 'tinyint', nullable: true })
  dayOfWeek: number | null;

  /** "HH:mm" 24h format, in the device's timezone. */
  @Column({ length: 5 })
  startTime: string;

  /** "HH:mm" 24h format, in the device's timezone. */
  @Column({ length: 5 })
  endTime: string;

  @Column({ nullable: true })
  label: string;

  @CreateDateColumn()
  createdAt: Date;
}
