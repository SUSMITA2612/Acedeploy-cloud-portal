import { IsEnum, IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum AllowedRegion {
  MUMBAI = 'ap-south-1',
  VIRGINIA = 'us-east-1',
  LONDON = 'eu-west-2',
}

export enum AllowedType {
  STANDARD = 'c6i.large',
  MEMORY = 'r6i.xlarge',
  GPU_NODE = 'g5.xlarge',
  K8S_WORKER = 'k8s.medium',
}

export class CreateInstanceDto {
  @ApiProperty({ example: 'prod-api-node-01' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  @Matches(/^[a-z0-9-]+$/, { message: 'Name must be lowercase alphanumeric with hyphens' })
  name: string;

  @ApiProperty({ enum: AllowedRegion, example: AllowedRegion.MUMBAI })
  @IsEnum(AllowedRegion)
  region: AllowedRegion;

  @ApiProperty({ enum: AllowedType, example: AllowedType.STANDARD })
  @IsEnum(AllowedType)
  instanceType: AllowedType;
}
