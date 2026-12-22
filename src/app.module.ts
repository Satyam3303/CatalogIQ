import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Sku, SkuSchema } from './schemas/sku.schema';
import { JobsController } from './jobs/jobs.controller';
import { LlmService } from './enrich/llm.service';
import { SkusController } from './skus/skus.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow('MONGO_URI'),
      }),
    }),
    MongooseModule.forFeature([{ name: Sku.name, schema: SkuSchema }]),
  ],
  controllers: [AppController, JobsController, SkusController],
  providers: [AppService, LlmService],
})
export class AppModule {}
