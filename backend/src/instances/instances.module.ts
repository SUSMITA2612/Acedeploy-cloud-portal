import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CloudInstance } from './instance.entity';
import { InstancesService } from './instances.service';
import { InstancesController } from './instances.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([CloudInstance]), AuthModule],
  controllers: [InstancesController],
  providers: [InstancesService],
})
export class InstancesModule {}
