import { Exclude } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Owner } from '../../owners/entities/owner.entity';

export enum DevicePlatform {
  ANDROID = 'android',
  IOS = 'ios',
}

export enum DeviceStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Entity('devices')
export class Device {
  @PrimaryGeneratedColumn()
  id: number;

  /** Public identifier shared with the mobile app, safe to expose. */
  @Column({ unique: true })
  deviceUid: string;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: DevicePlatform, default: DevicePlatform.ANDROID })
  platform: DevicePlatform;

  /** SHA-256 hash of the API key handed to the mobile app; never store plaintext. */
  @Exclude()
  @Column()
  apiKeyHash: string;

  @ManyToOne(() => Owner, (owner) => owner.devices, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'ownerId' })
  owner: Owner | null;

  @Column({ type: 'int', nullable: true })
  ownerId: number | null;

  @Column({ type: 'enum', enum: DeviceStatus, default: DeviceStatus.ACTIVE })
  status: DeviceStatus;

  @Column({ default: 'Asia/Ho_Chi_Minh' })
  timezone: string;

  @Column({ type: 'timestamp', nullable: true })
  lastSeenAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
