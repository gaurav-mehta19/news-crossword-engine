import type { Logger } from "../../application/ports";

type Level = "info" | "warn" | "error";

const write = (level: Level, message: string, fields?: Readonly<Record<string, unknown>>): void => {
  const time = new Date().toISOString().slice(11, 19);
  const suffix = fields && Object.keys(fields).length > 0 ? ` ${JSON.stringify(fields)}` : "";
  const line = `${time} ${level.toUpperCase().padEnd(5)} ${message}${suffix}`;
  if (level === "info") console.log(line);
  else console.error(line);
};

export const consoleLogger: Logger = {
  info: (message, fields) => write("info", message, fields),
  warn: (message, fields) => write("warn", message, fields),
  error: (message, fields) => write("error", message, fields),
};
