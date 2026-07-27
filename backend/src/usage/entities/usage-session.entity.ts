import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Device } from '../../devices/entities/device.entity';

/** A contiguous block of phone usage reported by the mobile app. */
@Entity('usage_sessions')
export class UsageSession {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Device, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'deviceId' })
  device: Device;

  @Column()
  deviceId: number;

  /** Foreground app package name, e.g. "com.facebook.katana". Null = whole-device screen-on session. */
  @Column({ type: 'varchar', nullable: true })
  appPackage: string | null;

  @Column({ type: 'varchar', nullable: true })
  appName: string | null;

  @Column({ type: 'datetime' })
  startedAt: Date;

  @Column({ type: 'datetime' })
  endedAt: Date;

  @Column({ type: 'int' })
  durationSeconds: number;

  @Column({ default: 'usage_stats' })
  source: string;

  @CreateDateColumn()
  createdAt: Date;
}
