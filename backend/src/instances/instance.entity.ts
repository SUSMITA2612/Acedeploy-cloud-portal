import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum InstanceStatus {
  PROVISIONING = 'PROVISIONING',
  RUNNING = 'RUNNING',
  STOPPED = 'STOPPED',
  TERMINATED = 'TERMINATED',
}

@Entity('cloud_instances')
export class CloudInstance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 80 })
  name: string;

  @Column({ default: 'ap-south-1' })
  region: string;

  @Column({ default: 'c6i.large' })
  instanceType: string;

  @Column({ type: 'enum', enum: InstanceStatus, default: InstanceStatus.PROVISIONING })
  status: InstanceStatus;

  @Column({ nullable: true })
  privateIp: string;

  @Column({ type: 'decimal', precision: 8, scale: 4, default: 0.085 })
  hourlyCostUsd: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
