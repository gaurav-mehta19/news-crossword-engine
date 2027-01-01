import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { z } from "zod";
import type { DocumentStore } from "../../application/ports";
import { StateError } from "../../shared/errors";

const isMissingFile = (error: unknown): boolean =>
  error instanceof Error && "code" in error && error.code === "ENOENT";

export class FileDocumentStore implements DocumentStore {
  constructor(private readonly baseDir: string) {}

  async readJson<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
    let raw: string;
    try {
      raw = await readFile(join(this.baseDir, path), "utf8");
    } catch (error) {
      if (isMissingFile(error)) return null;
      throw error;
    }
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch (cause) {
      throw new StateError(`${path} is not valid JSON`, { path, cause: String(cause) });
    }
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      throw new StateError(`${path} does not have the expected shape`, {
        path,
        issues: parsed.error.issues.slice(0, 5),
      });
    }
    return parsed.data;
  }

  async writeJson(path: string, value: unknown): Promise<void> {
    await this.writeText(path, `${JSON.stringify(value, null, 2)}\n`);
  }

  async writeText(path: string, text: string): Promise<void> {
    const target = join(this.baseDir, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, text, "utf8");
  }
}
