import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Owner } from './entities/owner.entity';
import { CreateOwnerDto } from './dto/create-owner.dto';
import { UpdateOwnerDto } from './dto/update-owner.dto';

@Injectable()
export class OwnersService {
  constructor(
    @InjectRepository(Owner) private readonly ownersRepo: Repository<Owner>,
  ) {}

  create(dto: CreateOwnerDto) {
    return this.ownersRepo.save(this.ownersRepo.create(dto));
  }

  findAll() {
    return this.ownersRepo.find({ order: { fullName: 'ASC' } });
  }

  async findOne(id: number) {
    const owner = await this.ownersRepo.findOne({ where: { id } });
    if (!owner) throw new NotFoundException('Owner not found');
    return owner;
  }

  async update(id: number, dto: UpdateOwnerDto) {
    const owner = await this.findOne(id);
    Object.assign(owner, dto);
    return this.ownersRepo.save(owner);
  }

  async remove(id: number) {
    const owner = await this.findOne(id);
    await this.ownersRepo.remove(owner);
  }
}
