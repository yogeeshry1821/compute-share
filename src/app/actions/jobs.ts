"use server";

import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

async function getUserId() {
  const cookieStore = await cookies();
  const session = await auth.api.getSession({
    headers: new Headers({ cookie: cookieStore.toString() }),
  });
  return session?.user?.id;
}

function parseJob(formData: FormData) {
  const rawTitle = formData.get("title");
  const rawDescription = formData.get("description");
  if (typeof rawTitle !== "string" || typeof rawDescription !== "string") return null;
  const title = rawTitle.trim();
  const description = rawDescription.trim();
  if (!title || title.length > 120 || description.length > 2000) return null;
  return { title, description: description || null };
}

export async function getJobs() {
  const userId = await getUserId();
  if (!userId) return { error: "Unauthorized" };
  const jobs = await prisma.job.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, description: true, status: true, createdAt: true },
  });
  return { jobs: jobs.map((job) => ({ ...job, createdAt: job.createdAt.toISOString() })) };
}

export async function createJob(formData: FormData) {
  const userId = await getUserId();
  if (!userId) return { error: "Unauthorized" };
  const data = parseJob(formData);
  if (!data) return { error: "Enter a title (up to 120 characters) and a description under 2,000 characters." };
  await prisma.job.create({ data: { ...data, userId } });
  return { success: true };
}

export async function updateJob(id: string, formData: FormData) {
  const userId = await getUserId();
  if (!userId) return { error: "Unauthorized" };
  if (!id) return { error: "Job not found" };
  const data = parseJob(formData);
  if (!data) return { error: "Enter a title (up to 120 characters) and a description under 2,000 characters." };
  const result = await prisma.job.updateMany({ where: { id, userId, status: "draft" }, data });
  if (!result.count) return { error: "Job not found or no longer editable" };
  return { success: true };
}

export async function deleteJob(id: string) {
  const userId = await getUserId();
  if (!userId) return { error: "Unauthorized" };
  if (!id) return { error: "Job not found" };
  const result = await prisma.job.deleteMany({ where: { id, userId, status: "draft" } });
  if (!result.count) return { error: "Job not found or no longer deletable" };
  return { success: true };
}
