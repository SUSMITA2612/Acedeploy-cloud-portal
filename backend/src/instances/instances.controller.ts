import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InstancesService } from './instances.service';
import { CreateInstanceDto } from './create-instance.dto';
import { InstanceStatus } from './instance.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Cloud Instances')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('instances')
export class InstancesController {
  constructor(private readonly instancesService: InstancesService) {}

  @Get()
  getAll() {
    return this.instancesService.findAll();
  }

  @Post()
  provision(@Body() dto: CreateInstanceDto) {
    return this.instancesService.create(dto);
  }

  @Patch(':id/status')
  changeStatus(@Param('id') id: string, @Body('status') status: InstanceStatus) {
    return this.instancesService.updateStatus(id, status);
  }
}
