// src/inngest/functions.ts
import prisma from "@/lib/db";
import { inngest } from "./client";

import * as Sentry from "@sentry/nextjs";
import { NonRetriableError } from "inngest";
import { topologicalSort } from "./utils";
import { NodeType } from "@/generated/prisma/enums";
import { getExecutor } from "@/features/executions/lib/executor-registry";

export const executeWorkflow = inngest.createFunction(
  { id: "execute-workflow", triggers: { event: "workflows/execute.workflow" } },
  async ({ event, step }) => {
    // lets check if we have a workflowId first
    const workflowId = event.data.workflowId;

    if (!workflowId) {
      throw new NonRetriableError("Workflow ID is Missing");
    }

    const sortedNodes = await step.run("prepare-workflow", async () => {
      const workflow = await prisma.workflow.findUniqueOrThrow({
        where: {
          id: workflowId,
        },
        include: { nodes: true, connections: true },
      });

      if (!workflow) {
        throw new NonRetriableError("Could not find the workflow");
      }

      return topologicalSort(workflow.nodes, workflow.connections);
    });

    const userId = await step.run("get-userId", async () => {
      const workflow = await prisma.workflow.findUniqueOrThrow({
        where: {
          id: workflowId,
        },
        select: {
          userId: true,
        },
      });
      return workflow.userId;
    });

    let context = event.data.initialData || {};

    for (const node of sortedNodes) {
      const executor = getExecutor(node.type as NodeType);

      context = await executor({
        data: node.data as Record<string, unknown>,
        nodeId: node.id,
        context,
        step,
        workflowId,
        userId,
      });
    }

    return {
      workflowId,
      result: context,
    };
  },
);
