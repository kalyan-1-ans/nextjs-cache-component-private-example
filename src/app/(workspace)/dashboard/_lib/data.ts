import "server-only";

import { requireWorkspaceUser } from "@/lib/access";
import { cacheTag } from "next/cache";
import {
  getOwnedProjectsForUser,
  getAssociatedProjectsForUser,
} from "@/server/services/project.service";
import { userProjectsTag } from "@/server/cache-tags";

async function getOwnedProjectsPrivate(userId: string) {
  "use cache: private";
  cacheTag(userProjectsTag(userId));

  return getOwnedProjectsForUser(userId);
}

async function getAssociatedProjectsPrivate(userId: string) {
  "use cache: private";
  cacheTag(userProjectsTag(userId));

  return getAssociatedProjectsForUser(userId);
}

export async function getWelcomeName() {
  const user = await requireWorkspaceUser();

  return user.name.split(" ")[0];
}

export async function getOwnedProjects() {
  const user = await requireWorkspaceUser();

  return getOwnedProjectsPrivate(user.id);
}

export async function getAssociatedProjects() {
  const user = await requireWorkspaceUser();

  return getAssociatedProjectsPrivate(user.id);
}
