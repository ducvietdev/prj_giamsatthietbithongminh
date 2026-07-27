import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Device } from '../../devices/entities/device.entity';

export const CurrentDevice = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): Device => {
    const request = ctx.switchToHttp().getRequest();
    return request.device;
  },
);
