import type { z } from "zod";
import type {
  DocumentStore,
  NewsSource,
  TextModel,
  TextRequest,
} from "../../src/application/ports";
import type { Article, NewsDay } from "../../src/domain/news";
import { PERSONAS } from "../../src/domain/personas";
import { FAN_TOPICS, type FanTopic } from "../../src/domain/topics";
import type { IsoDate } from "../../src/shared/dates";

const WORDS: Record<FanTopic, { headline: string[]; body: string[] }> = {
  sports: {
    headline: ["FULHAM", "ASHES", "RUGBY", "TENNIS", "DERBY"],
    body: [
      "WICKET",
      "BOWLER",
      "STRIKER",
      "KEEPER",
      "SAINTS",
      "PITCH",
      "MEDAL",
      "SPRINT",
      "COACH",
      "UMPIRE",
    ],
  },
  entertainment: {
    headline: ["OSCAR", "ALBUM", "SEQUEL", "DRAMA", "TOUR"],
    body: [
      "ACTOR",
      "SINGER",
      "TRAILER",
      "STUDIO",
      "GRAMMY",
      "SCRIPT",
      "CAMEO",
      "ENCORE",
      "LYRIC",
      "BALLAD",
    ],
  },
  current_affairs: {
    headline: ["BUDGET", "TARIFF", "LABOUR", "MERGER", "CHIPS"],
    body: [
      "SENATE",
      "BANKER",
      "STRIKE",
      "EXPORT",
      "TREATY",
      "BALLOT",
      "ROBOT",
      "TAXES",
      "UNION",
      "MAYOR",
    ],
  },
};

const KINDS = ["headline", "hinted", "deep"] as const;

const clueFor = (topic: FanTopic, article: number, kind: string): string =>
  `${topic} story ${article} ${kind}`;

const answerFor = (topic: FanTopic, article: number, kind: string): string => {
  const words = WORDS[topic];
  if (kind === "headline") return words.headline[article - 1] as string;
  return words.body[(article - 1) * 2 + (kind === "hinted" ? 0 : 1)] as string;
};

export class FakeNewsSource implements NewsSource {
  async fetchDay(date: IsoDate): Promise<NewsDay> {
    const articles: Article[] = FAN_TOPICS.flatMap((topic) =>
      Array.from({ length: 5 }, (_, index) => ({
        id: `${topic}/${date}/${index + 1}`,
        title: `${answerFor(topic, index + 1, "headline")} makes the news`,
        url: `https://example.com/${topic}/${date}/${index + 1}`,
        publishedDate: date,
        topic,
        section: topic,
        body: `The report mentions ${answerFor(topic, index + 1, "hinted")} and later ${answerFor(topic, index + 1, "deep")} in detail.`,
      })),
    );
    return { date, articles };
  }
}

export class FakeTextModel implements TextModel {
  readonly tasks: string[] = [];

  async generate<T>(request: TextRequest<T>): Promise<T> {
    this.tasks.push(request.task);
    return request.schema.parse(this.respond(request));
  }

  private respond<T>(request: TextRequest<T>): unknown {
    const [kind, ...rest] = request.task.split(":");
    if (kind === "write-clues") {
      const topic = rest[0] as FanTopic;
      return {
        entries: [1, 2, 3, 4, 5].flatMap((article) =>
          KINDS.map((clueKind) => ({
            article,
            kind: clueKind,
            answer: answerFor(topic, article, clueKind),
            clue: clueFor(topic, article, clueKind),
            evidence: "quoted",
          })),
        ),
      };
    }
    if (kind === "closed-book") {
      return {
        guesses: request.prompt
          .split("\n")
          .filter((line) => line.includes(" | clue: "))
          .map((line) => {
            const [topic, , article, clueKind] = String(line.split(" | clue: ")[1]).split(" ");
            return {
              id: String(line.split(" | ")[0]),
              answer:
                clueKind === "hinted"
                  ? answerFor(topic as FanTopic, Number(article), clueKind)
                  : "UNKNOWN",
            };
          }),
      };
    }
    if (kind === "judge-clues") {
      return {
        results: [...request.prompt.matchAll(/CASE (\S+)\n(.*)/g)].map((match) => ({
          id: match[1],
          supported: 1,
          specific: 1,
          guessability: String(match[2]).includes(" hinted") ? 2.5 : 0.5,
          appeal: 2,
        })),
      };
    }
    if (kind === "play") {
      const persona = PERSONAS.find((candidate) => candidate.id === rest[1]);
      return {
        answers: request.prompt
          .split("\n")
          .filter((line) => /^\d+[AD] \|/.test(line))
          .map((line) => {
            const parts = line.split(" | ");
            const [topic, , article, clueKind] = String(parts[4]).split(" ");
            const knows = topic === persona?.topic || clueKind === "headline";
            return {
              clue_id: parts[0],
              answer: knows ? answerFor(topic as FanTopic, Number(article), String(clueKind)) : "",
              confidence: knows ? 90 : 0,
            };
          }),
      };
    }
    if (kind === "diagnose-misses") {
      return {
        results: [...request.prompt.matchAll(/CASE (\S+)/g)].map((match) => ({
          id: match[1],
          cause: "no_access",
        })),
      };
    }
    return {
      takeaways: ["Outsiders only solved headline clues."],
      playbook: ["Prefer concrete nouns."],
    };
  }
}

export class MemoryDocumentStore implements DocumentStore {
  readonly files = new Map<string, string>();

  async readJson<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
    const raw = this.files.get(path);
    return raw === undefined ? null : schema.parse(JSON.parse(raw));
  }

  async writeJson(path: string, value: unknown): Promise<void> {
    this.files.set(path, JSON.stringify(value, null, 2));
  }

  async writeText(path: string, text: string): Promise<void> {
    this.files.set(path, text);
  }
}
