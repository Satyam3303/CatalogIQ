import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { InjectModel } from '@nestjs/mongoose';
import { Job } from 'bullmq';
import { Model } from 'mongoose';
import { Sku } from '../schemas/sku.schema';
import { FootwearSchema } from './attribute.schema';
import { LlmService } from './llm.service';

const SYSTEM = `You extract product attributes.
Read the product title and data. Fill an attribute when the title or data states it or clearly implies it.
Return null only when there is no evidence.
Fields:
- material: main material of the shoe, e.g. leather, canvas, mesh
- closure: one of laces, velcro, slip-on, buckle ("lace-up" means laces)`;

@Processor('enrich')
export class EnrichProcessor extends WorkerHost {
  constructor(
    @InjectModel(Sku.name) private readonly skus: Model<Sku>,
    private readonly llm: LlmService,
  ) {
    super();
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job<{ skuId: string }> | undefined) {
    if (!job) return;
    const attempts = job.opts.attempts ?? 1;
    if (job.attemptsMade >= attempts) {
      await this.skus.updateOne(
        { skuId: job.data.skuId },
        { $set: { status: 'failed' } },
      );
    }
  }

  async process(job: Job<{ skuId: string }>) {
    const sku = await this.skus.findOne({ skuId: job.data.skuId });
    if (!sku) return;

    const input = { title: sku.title, brand: sku.brand, attributes: sku.raw };
    const enriched = await this.llm.askJson(
      SYSTEM,
      JSON.stringify(input),
      FootwearSchema,
      'footwear',
    );
    sku.enriched = enriched;
    sku.status = 'enriched';
    await sku.save();
  }
}
