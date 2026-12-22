import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Job {
  @Prop({ required: true })
  fileName!: string;

  @Prop({ required: true })
  total!: number;

  @Prop({ type: [String], default: [] })
  skuIds!: string[];

  @Prop({ enum: ['uploaded', 'processing', 'done', 'failed'], default: 'uploaded' })
  status!: string;
}

export const JobSchema = SchemaFactory.createForClass(Job);