import 'multer';
import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectModel } from '@nestjs/mongoose';
import { parse } from 'csv-parse/sync';
import { Model } from 'mongoose';
import { Sku } from '../schemas/sku.schema';
import { Job } from 'src/schemas/job.schema';

@Controller('jobs')
export class JobsController {
  constructor(
    @InjectModel(Sku.name) private readonly skus: Model<Sku>,
    @InjectModel(Job.name) private readonly jobs: Model<Job>,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Send a CSV in the "file" field');
    }

    const rows: Record<string, string>[] = parse(file.buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true,
    });

    const operations = rows.map((row) => {
      const { sku_id, title, category, brand, ...rest } = row;
      if (!sku_id || !title || !category) {
        throw new BadRequestException(
          'Every row needs sku_id, title and category',
        );
      }
      const raw = Object.fromEntries(
        Object.entries(rest).filter(([, value]) => value !== ''),
      );
      return {
        updateOne: {
          filter: { skuId: sku_id },
          update: {
            $set: { title, category: category.toLowerCase(), brand, raw },
          },
          upsert: true,
        },
      };
    });

    await this.skus.bulkWrite(operations);
    return this.jobs.create({
      fileName: file.originalname,
      total: operations.length,
      skuIds: rows.map((r) => r.sku_id),
    });
  }
}
