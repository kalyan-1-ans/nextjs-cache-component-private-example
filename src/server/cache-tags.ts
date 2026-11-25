import "server-only";

export const userProfileTag = (userId: string) => `user:${userId}:profile`;
export const userProjectsTag = (userId: string) => `user:${userId}:projects`;
export const userNotificationsTag = (userId: string) => `user:${userId}:notifications`;
export const projectWorkspaceTag = (projectId: string) => `project:${projectId}:workspace`;
