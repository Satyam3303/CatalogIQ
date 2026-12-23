import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Sku, SkuSchema } from './schemas/sku.schema';
import { JobsController } from './jobs/jobs.controller';
import { LlmService } from './enrich/llm.service';
import { SkusController } from './skus/skus.controller';
import { EvalRun, EvalRunSchema } from './schemas/eval-run.schema';
import { ReviewItem, ReviewItemSchema } from './schemas/review-item.schema';
import { Job, JobSchema } from './schemas/job.schema';
import { BullModule } from '@nestjs/bullmq';
import { EnrichProcessor } from './enrich/enrich.processor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow('MONGO_URI'),
      }),
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('REDIS_HOST', 'localhost'),
          port: Number(config.get('REDIS_PORT', 6379)),
        },
      }),
    }),
    BullModule.registerQueue({ name: 'enrich' }),
    MongooseModule.forFeature([
      { name: Sku.name, schema: SkuSchema },
      { name: Job.name, schema: JobSchema },
      { name: ReviewItem.name, schema: ReviewItemSchema },
      { name: EvalRun.name, schema: EvalRunSchema },
    ]),
  ],
  controllers: [AppController, JobsController, SkusController],
  providers: [AppService, LlmService, EnrichProcessor],
})
export class AppModule {}
