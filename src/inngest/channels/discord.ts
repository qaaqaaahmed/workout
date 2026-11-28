import { realtime } from "inngest";
import { z } from "zod";

export const discordChannel = realtime.channel({
  name: ({ workflowId }: { workflowId: string }) => `discord:${workflowId}`,
  topics: {
    status: {
      schema: z.object({
        status: z.enum(["loading", "success", "error"]),
        nodeId: z.string(),
      }),
    },
  },
});
