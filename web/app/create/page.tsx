"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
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
import Chat from "@/components/Chat";
import { Config } from "@/types/common";
import { useConfigs } from "@/store/configContext";
import { useToast } from "@/components/ui/use-toast";

export const configSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  description: z.string(),
  instructions: z.string(),
  starters: z.string().array(),
  knowledge: z.instanceof(File).optional(),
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
      starters: [],
    },
  });

  function onSubmit(values: z.infer<typeof configSchema>) {
    console.log(values);
    dispatch({ type: "ADD_CONFIG", payload: values });
    toast({
      title: "Done!",
      description: "You've added new agent config",
    });
    form.reset();
  }

  return (
    <div className="flex w-full p-8">
      <div className="flex-grow">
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
            <Button type="submit">Submit</Button>
          </form>
        </Form>
      </div>

      <div className="flex-grow">
        <Chat />
      </div>
    </div>
  );
}
