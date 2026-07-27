import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class UsageSessionItemDto {
  @IsOptional()
  @IsString()
  appPackage?: string;

  @IsOptional()
  @IsString()
  appName?: string;

  @IsDateString()
  startedAt: string;

  @IsDateString()
  endedAt: string;

  @IsInt()
  @Min(0)
  durationSeconds: number;
}

export class CreateUsageSessionsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => UsageSessionItemDto)
  sessions: UsageSessionItemDto[];
}
