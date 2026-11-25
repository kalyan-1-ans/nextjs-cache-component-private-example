import "server-only";

import { connection } from "next/server";
import { cacheTag } from "next/cache";
import { z } from "zod";
import { cache } from "react";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/auth";
import { getUserById } from "@/server/services/user.service";
import { getProjectForUser } from "@/server/services/project.service";
import { userProfileTag } from "@/server/cache-tags";

async function getSessionUserPrivate() {
  "use cache: private";

  const session = await auth();

  if (!session?.user?.id) return null;

  const user = await getUserById(session.user.id);

  if (user) cacheTag(userProfileTag(user.id));

  return user;
}

async function resolveCurrentUser() {
  const user = await getSessionUserPrivate();

  if (!user) redirect("/login");

  return user;
}

export const requireUser = cache(async () => {
  // Auth.js may generate a CSRF token before reading cookies. Defer all auth work.
  // Keep connection() outside the private cache scope; Cache Components prohibit it there.
  await connection();

  return resolveCurrentUser();
});

// Server Components use the private session read directly so it can contribute to the App Shell.
export const requireWorkspaceUser = cache(resolveCurrentUser);

export async function requireProject(projectId: string) {
  z.string().min(1).max(100).parse(projectId);

  const user = await requireUser();
  const project = await getProjectForUser(projectId, user.id);

  if (!project) notFound();

  return { user, project };
}

export const requireWorkspaceProject = cache(async (projectId: string) => {
  z.string().min(1).max(100).parse(projectId);

  const user = await requireWorkspaceUser();
  const project = await getProjectForUser(projectId, user.id);

  if (!project) notFound();

  return { user, project };
});
