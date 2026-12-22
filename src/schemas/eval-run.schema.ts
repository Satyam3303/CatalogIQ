import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes } from 'mongoose';

@Schema({ timestamps: true })
export class EvalRun {
  @Prop({ required: true })
  label!: string;

  @Prop({ required: true })
  model!: string;

  @Prop({ type: SchemaTypes.Mixed, default: {} })
  metrics!: Record<string, number>;
}

export const EvalRunSchema = SchemaFactory.createForClass(EvalRun);