"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Skeleton } from "@/components/ui/skeleton";
import { getToolListingFeedback, type GetToolListingFeedbackInput } from "@/ai/flows/tool-listing-feedback";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

const formSchema = z.object({
  toolDescription: z.string().min(10, "Please provide a more detailed description."),
  rentalDates: z.string().min(5, "Please provide example rental dates."),
  borrowerFeedback: z.string().min(10, "Please provide some example borrower feedback."),
});

type AiFeedbackProps = {
  initialDescription: string;
};

export function AiFeedback({ initialDescription }: AiFeedbackProps) {
  const [suggestions, setSuggestions] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      toolDescription: initialDescription,
      rentalDates: "July 2024, weekends",
      borrowerFeedback: "The tool worked great but was a bit dirty on pickup. The price felt a little high for a weekend rental.",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setSuggestions(null);
    
    try {
      const input: GetToolListingFeedbackInput = {
        toolDescription: values.toolDescription,
        rentalDates: values.rentalDates,
        borrowerFeedback: values.borrowerFeedback,
      };
      const result = await getToolListingFeedback(input);
      setSuggestions(result.suggestions);
    } catch (e) {
      setError("An error occurred while generating suggestions. Please try again.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          <CardTitle className="font-headline">AI-Powered Listing Feedback</CardTitle>
        </div>
        <CardDescription>
          Get AI suggestions to improve your tool listing based on feedback and rental data.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="toolDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tool Description</FormLabel>
                  <FormControl>
                    <Textarea rows={4} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="rentalDates"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Popular Rental Dates / Times</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="borrowerFeedback"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Example Borrower Feedback</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex-col items-start gap-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Generating..." : "Get Suggestions"}
            </Button>
            {isLoading && (
               <div className="w-full space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
               </div>
            )}
            {error && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {suggestions && (
              <Alert>
                <AlertTitle className="font-headline flex items-center gap-2"><Sparkles className="h-4 w-4" /> Suggestions</AlertTitle>
                <AlertDescription className="whitespace-pre-wrap">{suggestions}</AlertDescription>
              </Alert>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
