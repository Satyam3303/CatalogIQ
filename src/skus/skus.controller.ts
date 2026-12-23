import {
  BadGatewayException,
  Controller,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { LlmService } from '../enrich/llm.service';
import { FootwearSchema } from '../enrich/attribute.schema';
import { Sku } from '../schemas/sku.schema';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

const SYSTEM = `You extract product attributes.
Read the product title and data. Fill an attribute when the title or data states it or clearly implies it.
Return null only when there is no evidence.
Fields:
- material: main material of the shoe, e.g. leather, canvas, mesh
- closure: one of laces, velcro, slip-on, buckle ("lace-up" means laces)`;

@Controller('skus')
export class SkusController {
  constructor(
    @InjectModel(Sku.name) private readonly skus: Model<Sku>,
    private readonly llm: LlmService,
    @InjectQueue('enrich') private readonly queue: Queue,
  ) {}

  @Post(':skuId/enrich')
  async enrich(@Param('skuId') skuId: string) {
    const sku = await this.skus.findOne({ skuId });
    if (!sku) throw new NotFoundException('SKU not found');

    const input = { title: sku.title, brand: sku.brand, attributes: sku.raw };

    try {
      const enriched = await this.llm.askJson(
        SYSTEM,
        JSON.stringify(input),
        FootwearSchema,
        'footwear',
      );
      sku.enriched = enriched;
      sku.status = 'enriched';
      await sku.save();
      return enriched;
    } catch (e) {
      sku.status = 'failed';
      await sku.save();
      throw new BadGatewayException(
        `Enrichment failed: ${(e as Error).message}`,
      );
    }
  }

  @Post(':skuId/queue')
  async enqueue(@Param('skuId') skuId: string) {
    await this.queue.add(
      'enrich-sku',
      { skuId },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
    return { queued: skuId };
  }
}
