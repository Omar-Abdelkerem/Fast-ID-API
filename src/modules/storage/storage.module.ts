import { Global, Module } from '@nestjs/common';
import { CloudinaryStorageDriver } from './cloudinary.storage';
import { LocalDiskStorageDriver } from './local-disk.storage';
import { StorageService } from './storage.service';

@Global()
@Module({
  providers: [LocalDiskStorageDriver, CloudinaryStorageDriver, StorageService],
  exports: [StorageService],
})
export class StorageModule {}
