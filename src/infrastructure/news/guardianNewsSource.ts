import { z } from "zod";
import type { NewsSource } from "../../application/ports";
import type { Article, NewsDay } from "../../domain/news";
import type { Topic } from "../../domain/topics";
import type { IsoDate } from "../../shared/dates";
import { UpstreamError } from "../../shared/errors";
import { requestJson } from "../http/httpClient";

const SERVICE = "Guardian";
const ENDPOINT = "https://content.guardianapis.com/search";
const PAGE_SIZE = 40;
const MIN_WORDS = 250;
const MAX_WORDS = 3000;
const SKIPPED_HEADLINES =
  /\b(live|quiz|crossword|in pictures|letters?|podcast|briefing|tv tonight|what to watch|cartoon|obituary)\b/i;

interface Slot {
  readonly filter: { readonly section?: string; readonly tag?: string };
  readonly take: number;
}

interface TopicPlan {
  readonly topic: Topic;
  readonly slots: readonly Slot[];
  readonly fallback: Slot["filter"];
  readonly total: number;
}

const PLANS: readonly TopicPlan[] = [
  {
    topic: "sports",
    slots: [
      { filter: { tag: "sport/cricket" }, take: 2 },
      { filter: { section: "football" }, take: 2 },
      { filter: { section: "sport" }, take: 1 },
    ],
    fallback: { section: "sport|football" },
    total: 5,
  },
  {
    topic: "entertainment",
    slots: [
      { filter: { section: "film" }, take: 2 },
      { filter: { section: "music" }, take: 2 },
      { filter: { tag: "lifeandstyle/celebrity" }, take: 1 },
    ],
    fallback: { section: "film|music|tv-and-radio|culture|stage" },
    total: 5,
  },
  {
    topic: "current_affairs",
    slots: [
      { filter: { section: "politics" }, take: 2 },
      { filter: { section: "business" }, take: 2 },
      { filter: { section: "technology" }, take: 1 },
    ],
    fallback: { section: "politics|business|technology|world|uk-news|us-news" },
    total: 5,
  },
  {
    topic: "other",
    slots: [],
    fallback: { section: "science|environment|society|lifeandstyle|travel|food" },
    total: 4,
  },
];

const SearchSchema = z.object({
  response: z.object({
    status: z.string(),
    results: z.array(
      z.object({
        id: z.string(),
        type: z.string(),
        sectionId: z.string(),
        webPublicationDate: z.string(),
        webUrl: z.url(),
        fields: z
          .object({
            headline: z.string().optional(),
            bodyText: z.string().optional(),
            wordcount: z.coerce.number().optional(),
          })
          .optional(),
      }),
    ),
  }),
});

type SearchResult = z.infer<typeof SearchSchema>["response"]["results"][number];

const isUsable = (result: SearchResult, date: IsoDate): boolean => {
  const words = result.fields?.wordcount ?? 0;
  const headline = result.fields?.headline ?? "";
  return (
    result.type === "article" &&
    result.webPublicationDate.startsWith(date) &&
    headline.length > 0 &&
    !SKIPPED_HEADLINES.test(headline) &&
    words >= MIN_WORDS &&
    words <= MAX_WORDS &&
    (result.fields?.bodyText ?? "").length > 0
  );
};

export class GuardianNewsSource implements NewsSource {
  constructor(private readonly apiKey: string) {}

  async fetchDay(date: IsoDate): Promise<NewsDay> {
    const taken = new Set<string>();
    const articles: Article[] = [];
    for (const plan of PLANS) {
      const chosen: SearchResult[] = [];
      const take = (results: readonly SearchResult[], count: number): void => {
        for (const result of results) {
          if (chosen.length >= plan.total || count <= 0) return;
          if (taken.has(result.id)) continue;
          taken.add(result.id);
          chosen.push(result);
          count -= 1;
        }
      };
      for (const slot of plan.slots) take(await this.search(date, slot.filter), slot.take);
      if (chosen.length < plan.total) {
        take(await this.search(date, plan.fallback), plan.total - chosen.length);
      }
      articles.push(
        ...chosen.map((result) => ({
          id: result.id,
          title: (result.fields?.headline ?? "").trim(),
          url: result.webUrl,
          publishedDate: date,
          topic: plan.topic,
          section: result.sectionId,
          body: (result.fields?.bodyText ?? "").trim(),
        })),
      );
    }
    return { date, articles };
  }

  private async search(date: IsoDate, filter: Slot["filter"]): Promise<SearchResult[]> {
    const query = new URLSearchParams({
      "from-date": date,
      "to-date": date,
      "page-size": String(PAGE_SIZE),
      "order-by": "newest",
      "show-fields": "headline,bodyText,wordcount",
      ...filter,
    });
    const response = await requestJson({
      service: SERVICE,
      url: `${ENDPOINT}?${query}`,
      headers: { "api-key": this.apiKey },
    });
    const parsed = SearchSchema.safeParse(response.body);
    if (!parsed.success) {
      throw new UpstreamError(
        "UPSTREAM_BAD_OUTPUT",
        SERVICE,
        "search response has an unexpected shape",
        response.status,
        { issues: parsed.error.issues.slice(0, 3) },
      );
    }
    return parsed.data.response.results.filter((result) => isUsable(result, date));
  }
}
