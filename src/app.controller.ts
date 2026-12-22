import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { LlmService } from './enrich/llm.service';
import { FootwearSchema } from './enrich/attribute.schema';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly llm: LlmService,
  ) {}

  @Get('llm-test')
  test() {
    return this.llm.askJson(
      `You extract product attributes.
Read the product title and data. Fill an attribute when the title or data states it or clearly implies it.
Return null only when there is no evidence.
Fields:
- material: main material of the shoe, e.g. leather, canvas, mesh
- closure: one of laces, velcro, slip-on, buckle ("lace-up" means laces)`,
      'Product: "Men\'s Running Shoe", brand Northpeak, color black.',
      FootwearSchema,
      'footwear',
    );
  }
}
