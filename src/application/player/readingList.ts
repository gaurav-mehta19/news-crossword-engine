import { type Article, digestOf, type NewsDay } from "../../domain/news";
import type { Persona } from "../../domain/personas";

export interface ReadingList {
  readonly fullArticles: readonly Article[];
  readonly headlines: readonly string[];
}

export const buildReadingList = (persona: Persona, news: NewsDay): ReadingList => ({
  fullArticles: news.articles.filter((article) => article.topic === persona.topic),
  headlines: news.articles
    .filter((article) => article.topic !== persona.topic)
    .map((article) => article.title),
});

export const renderReadingList = (reading: ReadingList): string => {
  const articles = reading.fullArticles
    .map((article, index) => `[${index + 1}] ${article.title}\n${digestOf(article)}`)
    .join("\n\n");
  const headlines = reading.headlines.map((headline) => `- ${headline}`).join("\n");
  return `ARTICLES YOU READ IN FULL\n${articles}\n\nHEADLINES YOU ONLY GLANCED AT\n${headlines}`;
};
