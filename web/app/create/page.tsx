"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Chat from "@/components/Chat";
import { useConfigs } from "@/store/configContext";
import { useToast } from "@/components/ui/use-toast";
import { v4 } from "uuid";

export const configSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  description: z.string(),
  instructions: z.string(),
  starters: z.string().array(),
  knowledge: z.instanceof(File).optional(),
  id: z.string(),
});

export default function Create() {
  const { dispatch } = useConfigs();

  const { toast } = useToast();

  const form = useForm<z.infer<typeof configSchema>>({
    resolver: zodResolver(configSchema),
    defaultValues: {
      name: "",
      description: "",
      instructions: "",
      starters: [""],
      id: v4(),
    },
  });

  function onSubmit(values: z.infer<typeof configSchema>) {
    console.log(values);
    dispatch({ type: "ADD_CONFIG", payload: values });
    toast({
      title: "Done!",
      description: "You've added new agent config",
    });
  }

  return (
    <div className="flex w-full p-8">
      <div className="flex-grow flex-1">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Name your AI" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Add short description about what it does"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="instructions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instructions</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="What does it do? What it should behave like? What it should avoid doing?"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="knowledge"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Knowledge</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      id="knowledge"
                      {...field}
                      value={field.value?.name}
                      onChange={(event) => {
                        event.target.files &&
                          console.log(event.target.files[0]);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="id"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input {...field} className="hidden" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit">Submit</Button>
          </form>
        </Form>
      </div>

      <div className="flex-grow flex-1">
        <Chat />
      </div>
    </div>
  );
}
