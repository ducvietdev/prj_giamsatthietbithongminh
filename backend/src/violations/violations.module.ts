import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Violation } from './entities/violation.entity';
import { ViolationsService } from './violations.service';
import { ViolationsController } from './violations.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Violation])],
  providers: [ViolationsService],
  controllers: [ViolationsController],
  exports: [ViolationsService],
})
export class ViolationsModule {}
