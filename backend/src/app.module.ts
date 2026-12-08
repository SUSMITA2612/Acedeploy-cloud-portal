import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstancesModule } from './instances/instances.module';
import { AuthModule } from './auth/auth.module';
import { CloudInstance } from './instances/instance.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USERNAME || 'rtds_admin',
      password: process.env.DB_PASSWORD || 'rtds_secret_password',
      database: process.env.DB_NAME || 'acedeploy_db',
      entities: [CloudInstance],
      synchronize: true,
    }),
    AuthModule,
    InstancesModule,
  ],
})
export class AppModule {}
