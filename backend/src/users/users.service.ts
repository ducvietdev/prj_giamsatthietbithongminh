import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    const count = await this.usersRepo.count();
    if (count > 0) return;

    const email = this.config.get<string>('admin.email')!;
    const password = this.config.get<string>('admin.password')!;
    const passwordHash = await bcrypt.hash(password, 10);

    await this.usersRepo.save(
      this.usersRepo.create({ email, passwordHash, fullName: 'Administrator', role: 'admin' }),
    );
    this.logger.warn(
      `No admin user found. Created default admin "${email}" - change the password after first login.`,
    );
  }

  findByEmail(email: string) {
    return this.usersRepo.findOne({ where: { email } });
  }

  findById(id: number) {
    return this.usersRepo.findOne({ where: { id } });
  }

  async updatePassword(id: number, newPassword: string) {
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.usersRepo.update(id, { passwordHash });
  }
}
