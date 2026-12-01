"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUserId } from "@/lib/authorization";

function positiveInteger(value: FormDataEntryValue | null, max: number) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 && number <= max ? number : null;
}

function parseOffer(formData: FormData) {
  const rawTitle = formData.get("title");
  const rawDescription = formData.get("description");
  const rawRate = formData.get("hourlyRate");
  const vcpuCores = positiveInteger(formData.get("vcpuCores"), 128);
  const ramGb = positiveInteger(formData.get("ramGb"), 2048);
  const diskGb = positiveInteger(formData.get("diskGb"), 4096);
  if (typeof rawTitle !== "string" || typeof rawDescription !== "string" || typeof rawRate !== "string") return null;
  const title = rawTitle.trim();
  const description = rawDescription.trim();
  if (!title || title.length > 120 || description.length > 2000 || !/^\d{1,7}(\.\d{1,2})?$/.test(rawRate)) return null;
  const hourlyRateCents = Math.round(Number(rawRate) * 100);
  if (!vcpuCores || !ramGb || !diskGb || hourlyRateCents < 1) return null;
  return {
    title,
    description: description || null,
    vcpuCores,
    ramGb,
    diskGb,
    hourlyRateCents,
    allowInternet: formData.get("allowInternet") === "on",
  };
}

export async function getProviderOffers() {
  const userId = await getCurrentUserId();
  if (!userId) return { error: "Unauthorized" };
  const machines = await prisma.machine.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, name: true, cpuCores: true, ramGb: true,
      listing: {
        select: { id: true, title: true, description: true, vcpuCores: true, ramGb: true, diskGb: true, hourlyRateCents: true, allowInternet: true, status: true },
      },
    },
  });
  return { machines };
}

export async function createOffer(machineId: string, formData: FormData) {
  const userId = await getCurrentUserId();
  if (!userId) return { error: "Unauthorized" };
  const data = parseOffer(formData);
  if (!data) return { error: "Check the title, resources, and hourly rate." };
  const machine = await prisma.machine.findFirst({
    where: { id: machineId, userId },
    select: { cpuCores: true, ramGb: true },
  });
  if (!machine) return { error: "Machine not found" };
  if (data.vcpuCores > machine.cpuCores || data.ramGb > machine.ramGb) {
    return { error: "The offer cannot exceed the machine's entered CPU or RAM." };
  }
  try {
    await prisma.listing.create({ data: { ...data, machineId } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "This machine already has an offer draft." };
    }
    throw error;
  }
  return { success: true };
}

export async function updateOffer(id: string, formData: FormData) {
  const userId = await getCurrentUserId();
  if (!userId) return { error: "Unauthorized" };
  const data = parseOffer(formData);
  if (!data) return { error: "Check the title, resources, and hourly rate." };
  const listing = await prisma.listing.findFirst({
    where: { id, status: "draft", machine: { userId } },
    select: { machine: { select: { cpuCores: true, ramGb: true } } },
  });
  if (!listing) return { error: "Draft not found" };
  if (data.vcpuCores > listing.machine.cpuCores || data.ramGb > listing.machine.ramGb) {
    return { error: "The offer cannot exceed the machine's entered CPU or RAM." };
  }
  const updated = await prisma.listing.updateMany({ where: { id, status: "draft", machine: { userId } }, data });
  if (!updated.count) return { error: "Draft is no longer editable" };
  return { success: true };
}

export async function deleteOffer(id: string) {
  const userId = await getCurrentUserId();
  if (!userId) return { error: "Unauthorized" };
  const deleted = await prisma.listing.deleteMany({ where: { id, status: "draft", machine: { userId } } });
  if (!deleted.count) return { error: "Draft not found" };
  return { success: true };
}

export async function getAvailableListings() {
  const userId = await getCurrentUserId();
  if (!userId) return { error: "Unauthorized" };
  const listings = await prisma.listing.findMany({
    where: {
      status: "available",
      verifiedAt: { not: null },
      machine: { lastSeenAt: { gte: new Date(Date.now() - 60_000) } },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, title: true, description: true, vcpuCores: true, ramGb: true,
      diskGb: true, hourlyRateCents: true, allowInternet: true,
      machine: { select: { gpuModel: true, location: true } },
    },
  });
  return { listings };
}
