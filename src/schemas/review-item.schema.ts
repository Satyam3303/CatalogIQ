import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class ReviewItem {
  @Prop({ required: true, index: true })
  skuId!: string;

  @Prop({ type: [String], default: [] })
  reasons!: string[];

  @Prop({ enum: ['pending', 'approved', 'rejected'], default: 'pending' })
  status!: string;
}

export const ReviewItemSchema = SchemaFactory.createForClass(ReviewItem);