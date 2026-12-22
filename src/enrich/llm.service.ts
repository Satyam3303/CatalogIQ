import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import { z } from 'zod';

@Injectable()
export class LlmService {
  private readonly client: OpenAI;
  private readonly model: string;

  constructor(config: ConfigService) {
    this.client = new OpenAI({
      apiKey: config.getOrThrow<string>('LLM_API_KEY'),
      baseURL: config.get<string>('LLM_BASE_URL'),
    });
    this.model = config.getOrThrow<string>('LLM_MODEL');
  }

  async ask(system: string, user: string) {
    const started = Date.now();
    const res = await this.client.chat.completions.create({
      model: this.model,
      temperature: 0,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    });
    return {
      text: res.choices[0]?.message.content ?? '',
      tokensIn: res.usage?.prompt_tokens ?? 0,
      tokensOut: res.usage?.completion_tokens ?? 0,
      ms: Date.now() - started,
    };
  }

    async askJson<T extends z.ZodType>(
    system: string,
    user: string,
    schema: T,
    name: string,
  ) {
    const res = await this.client.chat.completions.create({
      model: this.model,
      temperature: 0,
      response_format: zodResponseFormat(schema, name),
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    });
    const text = res.choices[0]?.message.content ?? '';
    return schema.parse(JSON.parse(text)) as z.infer<T>;
  }
}