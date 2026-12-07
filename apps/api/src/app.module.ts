import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as path from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BookingsModule } from './bookings/bookings.module';
import { LeadsModule } from './leads/leads.module';
import { ServicesModule } from './services/services.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [path.resolve(process.cwd(), '../../.env'), '.env'],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const port = Number(config.get<string>('POSTGRES_PORT'));
        return {
          type: 'postgres',
          host: config.get<string>('POSTGRES_HOST') || 'localhost',
          port: Number.isNaN(port) || !port ? 5438 : port,
          username: config.get<string>('POSTGRES_USER') || 'evolux_user',
          password: config.get<string>('POSTGRES_PASSWORD') || 'evolux_password',
          database: config.get<string>('POSTGRES_DB') || 'evolux_db',
          autoLoadEntities: true,
          synchronize: true,
        };
      },
    }),
    ServicesModule,
    LeadsModule,
    BookingsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
