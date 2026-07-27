import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Device } from '../../devices/entities/device.entity';
import { Owner } from '../../owners/entities/owner.entity';
import { UsageSession } from '../../usage/entities/usage-session.entity';

@Entity('violations')
export class Violation {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Device, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'deviceId' })
  device: Device;

  @Column()
  deviceId: number;

  @ManyToOne(() => Owner, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'ownerId' })
  owner: Owner | null;

  @Column({ type: 'int', nullable: true })
  ownerId: number | null;

  @ManyToOne(() => UsageSession, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usageSessionId' })
  usageSession: UsageSession | null;

  @Column({ type: 'int', nullable: true })
  usageSessionId: number | null;

  @Column({ type: 'datetime' })
  startedAt: Date;

  @Column({ type: 'datetime' })
  endedAt: Date;

  @Column({ type: 'int' })
  durationSeconds: number;

  @Column({ default: 'Ngoai khung gio cho phep' })
  reason: string;

  @CreateDateColumn()
  createdAt: Date;
}
