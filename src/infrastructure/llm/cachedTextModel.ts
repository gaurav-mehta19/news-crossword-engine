import { createHash } from "node:crypto";
import { z } from "zod";
import type { DocumentStore, ModelRole, TextModel, TextRequest } from "../../application/ports";

const EnvelopeSchema = z.object({ task: z.string(), value: z.unknown() });

export class CachedTextModel implements TextModel {
  constructor(
    private readonly inner: TextModel,
    private readonly store: DocumentStore,
    private readonly fingerprintOf: (role: ModelRole) => string,
  ) {}

  async generate<T>(request: TextRequest<T>): Promise<T> {
    const path = `llm/${this.keyOf(request)}.json`;
    const cached = await this.store.readJson(path, EnvelopeSchema);
    if (cached) {
      const parsed = request.schema.safeParse(cached.value);
      if (parsed.success) return parsed.data;
    }
    const value = await this.inner.generate(request);
    await this.store.writeJson(path, { task: request.task, value });
    return value;
  }

  private keyOf<T>(request: TextRequest<T>): string {
    return createHash("sha256")
      .update(
        JSON.stringify([
          this.fingerprintOf(request.role),
          request.role,
          request.system,
          request.prompt,
          z.toJSONSchema(request.schema),
          request.maxOutputTokens,
        ]),
      )
      .digest("hex")
      .slice(0, 32);
  }
}
