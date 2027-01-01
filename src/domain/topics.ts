import { z } from "zod";

export const TOPICS = ["sports", "entertainment", "current_affairs", "other"] as const;
export const TopicSchema = z.enum(TOPICS);
export type Topic = z.infer<typeof TopicSchema>;

export const FAN_TOPICS = ["sports", "entertainment", "current_affairs"] as const;
export type FanTopic = (typeof FAN_TOPICS)[number];

export const TOPIC_LABEL: Record<Topic, string> = {
  sports: "Sports",
  entertainment: "Entertainment",
  current_affairs: "Current affairs",
  other: "Other",
};
