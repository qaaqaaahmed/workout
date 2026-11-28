"use client";

import { type NodeProps, type Node, useReactFlow } from "@xyflow/react";
import { memo, useState } from "react";
import { BaseExecutionNode } from "../base-execution-node";
import { DiscordDialog, FormSchemaType } from "./dialog";
import { useParams } from "next/navigation";
import { useNodeStatus } from "../../hooks/use-node-status";
import { fetchDiscordRealtimeToken } from "./actions";

type DiscordNodeData = Partial<FormSchemaType>;
type DiscordNodeType = Node<DiscordNodeData>;

export const DiscordNode = memo((props: NodeProps<DiscordNodeType>) => {
  const { setNodes } = useReactFlow();
  const nodeData = props.data;
  const { workflowId } = useParams<{ workflowId: string }>();

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: `discord:${workflowId}`,
    topic: "status",
    refreshToken: () => fetchDiscordRealtimeToken({ workflowId }),
  });

  const description = nodeData?.content
    ? `Send: ${nodeData.content.slice(0, 50)}...`
    : "Not Configured";

  const [discordRequestDialogOpen, setDiscordRequestDialogOpen] =
    useState(false);

  const handleOpenDialog = () => setDiscordRequestDialogOpen(true);

  const handleSubmit = (values: FormSchemaType) => {
    setNodes((nodes) =>
      nodes.map((node) => {
        if (node.id === props.id) {
          return {
            ...node,
            data: {
              ...values,
            },
          };
        }

        return node;
      }),
    );
  };

  return (
    <>
      <DiscordDialog
        open={discordRequestDialogOpen}
        onOpenChange={setDiscordRequestDialogOpen}
        onSubmit={handleSubmit}
        defaultValues={nodeData}
      />
      <BaseExecutionNode
        {...props}
        id={props.id}
        icon="/logos/discord.svg"
        name="Discord"
        description={description}
        status={nodeStatus}
        onSettings={handleOpenDialog}
        onDoubleClick={handleOpenDialog}
      />
    </>
  );
});

DiscordNode.displayName = "DiscordNode";
