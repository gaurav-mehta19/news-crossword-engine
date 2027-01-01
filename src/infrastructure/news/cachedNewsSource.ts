import type { DocumentStore, NewsSource } from "../../application/ports";
import { type NewsDay, NewsDaySchema } from "../../domain/news";
import type { IsoDate } from "../../shared/dates";

export class CachedNewsSource implements NewsSource {
  constructor(
    private readonly inner: NewsSource,
    private readonly store: DocumentStore,
  ) {}

  async fetchDay(date: IsoDate): Promise<NewsDay> {
    const path = `news/${date}.json`;
    const cached = await this.store.readJson(path, NewsDaySchema);
    if (cached) return cached;
    const news = await this.inner.fetchDay(date);
    await this.store.writeJson(path, news);
    return news;
  }
}
