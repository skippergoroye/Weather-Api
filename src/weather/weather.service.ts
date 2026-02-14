import {
  Injectable,
  Inject,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import Redis from 'ioredis';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WeatherService {
  constructor(
    @Inject('REDIS_CLIENT') 
    private redis: Redis,
    private configService: ConfigService,
  ) {}

  async getWeather(city: string) {
    const cacheKey = `weather:${city.toLowerCase()}`;

    // 1️⃣ Check Redis cache
    const cached = await this.redis.get(cacheKey);

    if (cached) {
      return {
        source: 'cache',
        data: JSON.parse(cached),
      };
    }

    // 2️⃣ Call external API
    try {
      const apiKey = this.configService.get('WEATHER_API_KEY');
      const apiUrl = this.configService.get('WEATHER_API_URL');

      const response = await axios.get(
        `${apiUrl}/${city}?key=${apiKey}&unitGroup=metric`
      );

      const weatherData = response.data;

      const ttl = Number(this.configService.get('CACHE_TTL'));

      // 3️⃣ Save to Redis with expiration
      await this.redis.set(
        cacheKey,
        JSON.stringify(weatherData),
        'EX',
        ttl,
      );

      return {
        source: 'api',
        data: weatherData,
      };

    } catch (error) {
      if (error.response?.status === 404) {
        throw new HttpException('City not found', 404);
      }

      throw new HttpException(
        'Failed to fetch weather data',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }
}
