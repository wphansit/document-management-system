import { redirect } from "next/navigation";
import { auth } from "../../auth";
import { ensureReady } from "./db";
import { findUserById, toActor } from "./users";
import type { Actor } from "./types";

export async function currentActor(): Promise<Actor | null> {
  await ensureReady();
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await findUserById(session.user.id);
  return user ? toActor(user) : null;
}

export async function requirePageActor(): Promise<Actor> {
  const actor = await currentActor();
  if (!actor) redirect("/login");
  return actor;
}
