import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { generateApiKey, hashApiKey } from '../common/utils/crypto.util';
import { CreateDeviceDto } from './dto/create-device.dto';
import { UpdateDeviceDto } from './dto/update-device.dto';
import { Device } from './entities/device.entity';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(Device) private readonly devicesRepo: Repository<Device>,
  ) {}

  /**
   * Creates a device row and returns the plaintext API key exactly once.
   * The caller (admin) must copy it into the mobile app during setup -
   * it cannot be retrieved again, only regenerated.
   */
  async create(dto: CreateDeviceDto): Promise<{ device: Device; apiKey: string }> {
    const apiKey = generateApiKey();
    const device = this.devicesRepo.create({
      name: dto.name,
      platform: dto.platform,
      ownerId: dto.ownerId ?? null,
      timezone: dto.timezone,
      deviceUid: randomUUID(),
      apiKeyHash: hashApiKey(apiKey),
    });
    const saved = await this.devicesRepo.save(device);
    return { device: saved, apiKey };
  }

  findAll() {
    return this.devicesRepo.find({
      relations: { owner: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const device = await this.devicesRepo.findOne({
      where: { id },
      relations: { owner: true },
    });
    if (!device) throw new NotFoundException('Device not found');
    return device;
  }

  findByDeviceUid(deviceUid: string) {
    return this.devicesRepo.findOne({ where: { deviceUid }, relations: { owner: true } });
  }

  async update(id: number, dto: UpdateDeviceDto) {
    const device = await this.findOne(id);
    Object.assign(device, dto);
    return this.devicesRepo.save(device);
  }

  async remove(id: number) {
    const device = await this.findOne(id);
    await this.devicesRepo.remove(device);
  }

  async regenerateApiKey(id: number): Promise<{ device: Device; apiKey: string }> {
    const device = await this.findOne(id);
    const apiKey = generateApiKey();
    device.apiKeyHash = hashApiKey(apiKey);
    const saved = await this.devicesRepo.save(device);
    return { device: saved, apiKey };
  }

  async touchLastSeen(id: number) {
    await this.devicesRepo.update(id, { lastSeenAt: new Date() });
  }

  matchesApiKey(device: Device, apiKey: string): boolean {
    return device.apiKeyHash === hashApiKey(apiKey);
  }
}
