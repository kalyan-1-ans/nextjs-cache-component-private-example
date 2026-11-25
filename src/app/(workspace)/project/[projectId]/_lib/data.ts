import "server-only";

import { cache } from "react";
import { cacheTag } from "next/cache";
import { notFound } from "next/navigation";
import { requireWorkspaceProject } from "@/lib/access";
import { getProjectIssues } from "@/server/services/issue.service";
import { getProjectForUser } from "@/server/services/project.service";
import { getProjectSprints } from "@/server/services/sprint.service";
import { getProjectMembers } from "@/server/services/user.service";
import { projectWorkspaceTag, userProfileTag } from "@/server/cache-tags";

async function getProjectDetailsPrivate(projectId: string, userId: string) {
  "use cache: private";
  cacheTag(projectWorkspaceTag(projectId));

  return getProjectForUser(projectId, userId);
}

export const getProjectDetails = cache(async (projectId: string) => {
  const { user } = await requireWorkspaceProject(projectId);
  const project = await getProjectDetailsPrivate(projectId, user.id);

  if (!project) notFound();

  return { user, project };
});

async function getProjectIssuesPrivate(projectId: string, userId: string) {
  "use cache: private";
  cacheTag(projectWorkspaceTag(projectId), userProfileTag(userId));

  return getProjectIssues(projectId, userId);
}

async function getProjectSprintsPrivate(projectId: string, userId: string) {
  "use cache: private";
  cacheTag(projectWorkspaceTag(projectId));

  return getProjectSprints(projectId, userId);
}

async function getProjectMembersPrivate(projectId: string, userId: string) {
  "use cache: private";
  cacheTag(projectWorkspaceTag(projectId), userProfileTag(userId));

  return getProjectMembers(projectId, userId);
}

export async function getProjectNavigationData(projectId: string) {
  const { user } = await getProjectDetails(projectId);
  const sprints = await getProjectSprintsPrivate(projectId, user.id);

  return { hasActive: sprints.some((sprint) => sprint.status === "ACTIVE") };
}

export async function getProjectData(projectId: string) {
  const { project, user } = await getProjectDetails(projectId);
  const [issues, sprints, users] = await Promise.all([
    getProjectIssuesPrivate(projectId, user.id),
    getProjectSprintsPrivate(projectId, user.id),
    getProjectMembersPrivate(projectId, user.id),
  ]);

  return { project, user, issues, sprints, users };
}

export type ProjectData = Awaited<ReturnType<typeof getProjectData>>;

export type IssueItem = ProjectData["issues"][number];
