import "server-only";

import { requireWorkspaceUser } from "@/lib/access";
import { cacheTag } from "next/cache";
import { userNotificationsTag } from "@/server/cache-tags";
import { getNotificationsForUser } from "@/server/services/notification.service";

async function getNotificationsPrivate(userId: string) {
  "use cache: private";
  cacheTag(userNotificationsTag(userId));

  return getNotificationsForUser(userId);
}

export async function getWorkspaceNotifications() {
  const user = await requireWorkspaceUser();

  return getNotificationsPrivate(user.id);
}
