import { z } from "zod";
import { IsoDateSchema } from "../shared/dates";
import { firstWords } from "../shared/text";
import { type Topic, TopicSchema } from "./topics";

export const ArticleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  url: z.url(),
  publishedDate: IsoDateSchema,
  topic: TopicSchema,
  section: z.string().min(1),
  body: z.string(),
});

export type Article = z.infer<typeof ArticleSchema>;

export const NewsDaySchema = z.object({
  date: IsoDateSchema,
  articles: z.array(ArticleSchema),
});

export type NewsDay = z.infer<typeof NewsDaySchema>;

export const articlesOn = (news: NewsDay, topic: Topic): Article[] =>
  news.articles.filter((article) => article.topic === topic);

export const DIGEST_WORDS = 350;

export const digestOf = (article: Article): string => firstWords(article.body, DIGEST_WORDS);
