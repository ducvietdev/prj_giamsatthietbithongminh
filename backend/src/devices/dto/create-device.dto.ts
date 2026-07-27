import { IsEnum, IsInt, IsOptional, IsString, MinLength } from 'class-validator';
import { DevicePlatform } from '../entities/device.entity';

export class CreateDeviceDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsOptional()
  @IsEnum(DevicePlatform)
  platform?: DevicePlatform;

  @IsOptional()
  @IsInt()
  ownerId?: number;

  @IsOptional()
  @IsString()
  timezone?: string;
}
