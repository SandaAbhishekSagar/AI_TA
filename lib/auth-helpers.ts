// Helper functions for authentication and authorization

import { auth } from "./auth";
import { redirect } from "next/navigation";
import { db } from "./db";

/**
 * Gets the current authenticated user session
 * Redirects to sign-in if not authenticated
 */
export async function getCurrentUser() {
  const session = await auth();
  
  if (!session?.user) {
    redirect("/auth/signin");
  }

  return session.user;
}

/**
 * Checks if the current user owns a resource
 * Useful for ensuring professors can only access their own courses/assignments
 */
export async function checkResourceOwnership(resourceOwnerId: string) {
  const user = await getCurrentUser();
  
  // Admins can access everything
  if (user.role === "ADMIN") {
    return true;
  }

  // Users can only access their own resources
  return user.id === resourceOwnerId;
}

/**
 * Gets user's courses
 */
export async function getUserCourses() {
  const user = await getCurrentUser();
  
  return db.course.findMany({
    where: {
      ownerId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
