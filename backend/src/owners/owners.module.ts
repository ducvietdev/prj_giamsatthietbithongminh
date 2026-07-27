import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Owner } from './entities/owner.entity';
import { OwnersService } from './owners.service';
import { OwnersController } from './owners.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Owner])],
  providers: [OwnersService],
  controllers: [OwnersController],
  exports: [OwnersService],
})
export class OwnersModule {}
