import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CloudInstance, InstanceStatus } from './instance.entity';
import { CreateInstanceDto, AllowedType } from './create-instance.dto';

const PRICING_MAP: Record<AllowedType, number> = {
  [AllowedType.STANDARD]: 0.085,
  [AllowedType.MEMORY]: 0.252,
  [AllowedType.GPU_NODE]: 1.006,
  [AllowedType.K8S_WORKER]: 0.064,
};

@Injectable()
export class InstancesService {
  constructor(
    @InjectRepository(CloudInstance)
    private readonly instanceRepo: Repository<CloudInstance>,
  ) {}

  async findAll(): Promise<CloudInstance[]> {
    return this.instanceRepo.find({ order: { createdAt: 'DESC' } });
  }

  async create(dto: CreateInstanceDto): Promise<CloudInstance> {
    const oct3 = Math.floor(Math.random() * 250) + 1;
    const oct4 = Math.floor(Math.random() * 250) + 1;

    const instance = this.instanceRepo.create({
      ...dto,
      status: InstanceStatus.RUNNING,
      privateIp: `10.24.${oct3}.${oct4}`,
      hourlyCostUsd: PRICING_MAP[dto.instanceType],
    });
    return this.instanceRepo.save(instance);
  }

  async updateStatus(id: string, status: InstanceStatus): Promise<CloudInstance> {
    const instance = await this.instanceRepo.findOne({ where: { id } });
    if (!instance) throw new NotFoundException(`Instance ${id} not found`);
    if (instance.status === InstanceStatus.TERMINATED) {
      throw new BadRequestException('Cannot change state of a terminated instance');
    }
    instance.status = status;
    return this.instanceRepo.save(instance);
  }
}
