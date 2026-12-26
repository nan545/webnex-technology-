import "server-only";
import { NotificationStatus } from "@/generated/prisma/client";
import { prisma } from "@/server/db";
import { runAsDatabaseActor } from "@/server/db-context";
import { DeliveryError } from "@/server/integrations/delivery-error";
import {
  getMetaWhatsAppConfiguration,
  sendMetaWhatsAppText,
} from "@/server/integrations/meta-whatsapp";

const maximumAttempts = 5;

export function dispatchWhatsAppOutbox(batchSize = 20) {
  return runAsDatabaseActor({ kind: "system" }, () => dispatchPending(batchSize));
}

async function dispatchPending(batchSize: number) {
  const configuration = getMetaWhatsAppConfiguration();
  if (!configuration) {
    throw new Error(
      "Meta WhatsApp is not configured. Set WHATSAPP_META_PHONE_NUMBER_ID, WHATSAPP_META_ACCESS_TOKEN, and WHATSAPP_PERSONAL_NUMBER.",
    );
  }

  await prisma.notificationOutbox.updateMany({
    where: {
      status: NotificationStatus.PROCESSING,
      updatedAt: { lt: new Date(Date.now() - 2 * 60_000) },
    },
    data: { status: NotificationStatus.PENDING },
  });

  const pending = await prisma.notificationOutbox.findMany({
    where: {
      status: NotificationStatus.PENDING,
      nextAttemptAt: { lte: new Date() },
      event: "ENQUIRY_WHATSAPP_RECEIVED",
    },
    orderBy: { createdAt: "asc" },
    take: batchSize,
    select: { id: true },
  });

  const counts = { accepted: 0, retried: 0, failed: 0, skipped: 0 };
  for (const candidate of pending) {
    const claimed = await prisma.notificationOutbox.updateMany({
      where: {
        id: candidate.id,
        status: NotificationStatus.PENDING,
        nextAttemptAt: { lte: new Date() },
      },
      data: {
        status: NotificationStatus.PROCESSING,
        attemptCount: { increment: 1 },
      },
    });
    if (claimed.count !== 1) {
      counts.skipped += 1;
      continue;
    }

    const outbox = await prisma.notificationOutbox.findUnique({
      where: { id: candidate.id },
      select: {
        id: true,
        attemptCount: true,
        enquiry: {
          select: {
            id: true,
            reference: true,
            name: true,
            email: true,
            phone: true,
            organization: true,
            service: true,
            budget: true,
            message: true,
            whatsappConsentAt: true,
          },
        },
      },
    });
    if (!outbox) {
      counts.skipped += 1;
      continue;
    }

    const enquiry = outbox.enquiry;
    const text = [
      "New project enquiry",
      `Reference: ${enquiry.reference}`,
      `Name: ${enquiry.name}`,
      `Email: ${enquiry.email}`,
      `Phone: ${enquiry.phone ?? "Not provided"}`,
      `Company: ${enquiry.organization ?? "Not provided"}`,
      `Service: ${enquiry.service}`,
      `Budget: ${enquiry.budget ?? "Not provided"}`,
      `Project: ${enquiry.message}`,
      `WhatsApp consent: ${enquiry.whatsappConsentAt ? "Yes" : "No"}`,
    ].join("\n");

    try {
      const providerMessageId = await sendMetaWhatsAppText(
        configuration,
        configuration.WHATSAPP_PERSONAL_NUMBER,
        text,
        [
          enquiry.reference,
          enquiry.name,
          enquiry.email,
          enquiry.phone ?? "Not provided",
          enquiry.organization ?? "Not provided",
          enquiry.service,
          enquiry.budget ?? "Not provided",
          enquiry.message,
        ],
      );
      await prisma.notificationOutbox.update({
        where: { id: outbox.id },
        data: {
          status: NotificationStatus.SENT,
          sentAt: new Date(),
          providerMessageId,
          lastError: null,
        },
      });
      counts.accepted += 1;
    } catch (error) {
      const transient = error instanceof DeliveryError && error.transient;
      const shouldRetry = transient && outbox.attemptCount < maximumAttempts;
      const retryDelayMs = Math.min(60 * 60_000, 30_000 * 2 ** (outbox.attemptCount - 1));
      await prisma.notificationOutbox.update({
        where: { id: outbox.id },
        data: {
          status: shouldRetry ? NotificationStatus.PENDING : NotificationStatus.FAILED,
          nextAttemptAt: shouldRetry ? new Date(Date.now() + retryDelayMs) : undefined,
          lastError:
            error instanceof DeliveryError
              ? error.message.slice(0, 500)
              : "Unexpected WhatsApp delivery error.",
        },
      });
      if (shouldRetry) counts.retried += 1;
      else counts.failed += 1;
    }
  }
  return counts;
}
