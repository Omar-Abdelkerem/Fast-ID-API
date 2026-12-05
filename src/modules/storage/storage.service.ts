import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CloudinaryStorageDriver } from './cloudinary.storage';
import { LocalDiskStorageDriver } from './local-disk.storage';

@Injectable()
export class StorageService {
  private readonly useCloudinary: boolean;

  constructor(
    configService: ConfigService,
    private readonly localDriver: LocalDiskStorageDriver,
    private readonly cloudinaryDriver: CloudinaryStorageDriver,
  ) {
    this.useCloudinary = configService.get<string>('STORAGE_DRIVER', 'local') === 'cloudinary';
  }

  async put(key: string, buffer: Buffer, mimeType: string): Promise<void> {
    if (this.useCloudinary) {
      await this.cloudinaryDriver.put(key, buffer, mimeType);
      return;
    }
    await this.localDriver.put(key, buffer);
  }

  async getStream(key: string): Promise<NodeJS.ReadableStream> {
    if (this.useCloudinary) {
      return this.cloudinaryDriver.getStream(key);
    }
    return this.localDriver.getStream(key);
  }

  async delete(key: string): Promise<void> {
    if (this.useCloudinary) {
      await this.cloudinaryDriver.delete(key);
      return;
    }
    await this.localDriver.delete(key);
  }
}
