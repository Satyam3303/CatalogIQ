import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes } from 'mongoose';

@Schema({ timestamps: true })
export class Sku {
  @Prop({ required: true, unique: true })
  skuId!: string;

  @Prop({ required: true })
  title!: string;

  @Prop({ required: true })
  category!: string;

  @Prop({ default: '' })
  brand!: string;

  @Prop({ type: SchemaTypes.Mixed, default: {} })
  raw!: Record<string, string>;

  @Prop({ type: SchemaTypes.Mixed, default: null })
  enriched!: Record<string, unknown> | null;

  @Prop({ enum: ['uploaded', 'enriched', 'failed'], default: 'uploaded' })
  status!: string;
}

export type SkuDocument = HydratedDocument<Sku>;
export const SkuSchema = SchemaFactory.createForClass(Sku);