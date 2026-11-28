import { realtime } from "inngest";
import { z } from "zod";

export const slackChannel = realtime.channel({
  name: ({ workflowId }: { workflowId: string }) => `slack:${workflowId}`,
  topics: {
    status: {
      schema: z.object({
        status: z.enum(["loading", "success", "error"]),
        nodeId: z.string(),
      }),
    },
  },
});
