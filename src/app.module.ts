import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WeatherModule } from './weather/weather.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { RedisModule } from './redis/redis.module';


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot({
      ttl: 60 as any,
      limit: 10,
    } as any),
    WeatherModule,
    RedisModule,
  ],
})
export class AppModule {}
