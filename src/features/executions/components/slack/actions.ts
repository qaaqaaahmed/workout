"use server";

import { getClientSubscriptionToken } from "inngest/react";
import { inngest } from "@/inngest/client";
import { requireAuth } from "@/lib/auth-utils";
import prisma from "@/lib/db";
import { slackChannel } from "@/inngest/channels/slack";

export async function fetchSlackRealtimeToken({
  workflowId,
}: {
  workflowId: string;
}): ReturnType<typeof getClientSubscriptionToken> {
  const session = await requireAuth();

  const workflow = await prisma.workflow.findUniqueOrThrow({
    where: {
      id: workflowId,
      userId: session.user.id,
    },
  });
  return getClientSubscriptionToken(inngest, {
    channel: slackChannel({ workflowId: workflow.id }),
    topics: ["status"],
  });
}
