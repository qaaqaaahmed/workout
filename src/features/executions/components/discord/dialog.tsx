"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod/v4";

interface DiscordDialogProps {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  defaultValues: Partial<FormSchemaType>;
  onSubmit: (values: FormSchemaType) => void;
}

const formSchema = z.object({
  variableName: z
    .string()
    .min(1, { error: "Variable Name is required" })
    .regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/, {
      error:
        "Variable Name must start with a letter an underscore or $ and must contain only a letter, a number or an underscore or $",
    }),
  username: z.string().optional(),
  content: z.string().min(1, { error: "Content is required" }).max(2000, {
    error: "Content cannot be over 2000 characters as per discord",
  }),
  webhookUrl: z.string().min(1, { error: "Webhook url is required" }),
});

export type FormSchemaType = z.infer<typeof formSchema>;

export const DiscordDialog = ({
  open,
  onOpenChange,
  defaultValues,
  onSubmit,
}: DiscordDialogProps) => {
  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variableName: defaultValues.variableName || "",
      content: defaultValues.content || "",
      webhookUrl: defaultValues.webhookUrl || "",
    },
  });

  const watchVariableName = form.watch("variableName") || "myDiscord";

  const handleSubmit = (values: FormSchemaType) => {
    onSubmit(values);
    onOpenChange(false);
  };

  useEffect(() => {
    if (open) {
      form.reset({
        variableName: defaultValues.variableName || "",
        content: defaultValues.content || "",
        webhookUrl: defaultValues.webhookUrl || "",
      });
    }
  }, [defaultValues, form, open]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Discord Configurations</DialogTitle>
          <DialogDescription>
            Configure the Discord configurations for this node
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            className="space-y-8 mt-4"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <FormField
              name="variableName"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Variable Name</FormLabel>
                  <FormControl>
                    <Input placeholder="myDiscord" {...field} />
                  </FormControl>
                  <FormDescription>
                    Use this name to reference the result in other nodes.{" "}
                    {`{{${watchVariableName}.content}}`}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="webhookUrl"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Webhook URL</FormLabel>

                  <FormControl>
                    <Input
                      placeholder="https://www.discord.com/api/webhooks"
                      {...field}
                    />
                  </FormControl>

                  <FormDescription>
                    Get this from discord channel settings -&gt; Integrations
                    -&gt; webhooks
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="content"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content</FormLabel>

                  <FormControl>
                    <Textarea
                      {...field}
                      className="min-h-[120px] font-mono text-sm"
                      placeholder={`Summary: {{myOpenai.aiResponse}}`}
                    />
                  </FormControl>

                  <FormDescription>
                    The message to send. Use {"{{variables}}"} for simple values
                    or {"{{json variable}}"} to stringify objects
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="username"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bot username (Optional)</FormLabel>

                  <FormControl>
                    <Input placeholder="myBot" {...field} />
                  </FormControl>

                  <FormDescription>
                    This will be the name of the bot sending you a message on
                    discord. It will override the webhook&apos;s default
                    username
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="mt-4">
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
