import type { Actor } from "./sequences/types";

/** Colour means "who is talking" everywhere on the page: three people, the app's servers, outsiders. */
export type Speaker = "a" | "b" | "c" | "server" | "outside";

export function speaker(actor: Pick<Actor, "id" | "kind"> | undefined): Speaker {
  if (!actor) return "server";
  if (actor.id === "a" || actor.id === "b" || actor.id === "c") return actor.id;
  return actor.kind === "external" ? "outside" : "server";
}
