import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { DevicesService } from '../../devices/devices.service';
import { DeviceStatus } from '../../devices/entities/device.entity';

/**
 * Authenticates requests coming from the mobile app using the
 * `x-device-uid` / `x-device-key` header pair issued when the device
 * was registered by an admin. Attaches the resolved Device to the
 * request so handlers can use @CurrentDevice().
 */
@Injectable()
export class DeviceKeyGuard implements CanActivate {
  constructor(private readonly devicesService: DevicesService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const deviceUid = request.headers['x-device-uid'];
    const apiKey = request.headers['x-device-key'];

    if (!deviceUid || !apiKey) {
      throw new UnauthorizedException('Missing device credentials');
    }

    const device = await this.devicesService.findByDeviceUid(String(deviceUid));
    if (!device || !this.devicesService.matchesApiKey(device, String(apiKey))) {
      throw new UnauthorizedException('Invalid device credentials');
    }
    if (device.status !== DeviceStatus.ACTIVE) {
      throw new UnauthorizedException('Device is inactive');
    }

    request.device = device;
    return true;
  }
}
