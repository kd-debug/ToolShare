"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/context/user-context";
import { addTool } from "@/services/tools";

const formSchema = z.object({
  name: z.string().min(3, "Tool name must be at least 3 characters."),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters.")
    .max(500, "Description must be less than 500 characters."),
  category: z.string({ required_error: "Please select a category." }),
  price: z.coerce.number().min(1, "Price must be a positive number."),
  imageFile: z.instanceof(File, { message: "An image is required." }).refine(file => file.size > 0, "An image is required."),
  dataAiHint: z.string().min(2, "Please provide a hint for the AI.").max(20, "Hint must be less than 20 characters."),
  minRentDays: z.coerce.number().int().min(1, "Minimum days must be at least 1."),
  maxRentDays: z.coerce.number().int().min(1, "Maximum days must be at least 1."),
  ownerAddress: z.string().min(10, "Please enter a valid address."),
  deliveryAvailable: z.boolean().default(false).optional(),
  deliveryRadius: z.coerce.number().int().optional(),
}).refine((data) => data.maxRentDays >= data.minRentDays, {
    message: "Max days must be greater than or equal to min days.",
    path: ["maxRentDays"],
});

export function ListToolForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: isUserLoading } = useUser();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 100,
      dataAiHint: "tool",
      minRentDays: 1,
      maxRentDays: 7,
      ownerAddress: "",
      deliveryAvailable: false,
      deliveryRadius: 0,
    },
  });

  const { isSubmitting } = form.formState;
  const deliveryAvailable = form.watch("deliveryAvailable");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Not Authenticated",
        description: "You must be logged in to list a tool.",
      });
      return;
    }

    try {
      await addTool({ 
        ...values, 
        ownerId: user.uid, 
        ownerName: user.displayName || 'Anonymous', 
        ownerAvatar: user.photoURL || '' 
      });
      toast({
        title: "Tool Listed!",
        description: "Your tool is now available for others to rent.",
      });
      router.push("/dashboard");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Listing Failed",
        description: error.message,
      });
    }
  }
  
  if (!isClient) {
    return null;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tool Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., DeWalt 20V MAX Cordless Drill" {...field} />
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
                <Textarea
                  rows={5}
                  placeholder="Describe your tool, its condition, and any accessories included."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Power Tools">Power Tools</SelectItem>
                    <SelectItem value="Gardening">Gardening</SelectItem>
                    <SelectItem value="Cleaning">Cleaning</SelectItem>
                    <SelectItem value="Ladders">Ladders</SelectItem>
                    <SelectItem value="Automotive">Automotive</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price per day (₹)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="100" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="minRentDays"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Min. Rental Days</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="maxRentDays"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Max. Rental Days</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="ownerAddress"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Your Address</FormLabel>
              <FormControl>
                <Textarea
                  rows={3}
                  placeholder="Full address for tool pickup"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-4">
          <FormField
            control={form.control}
            name="deliveryAvailable"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>
                    Do you offer delivery for this tool?
                  </FormLabel>
                  <FormDescription>
                    Check this box if you are willing to deliver the tool to the renter.
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          {deliveryAvailable && (
            <FormField
              control={form.control}
              name="deliveryRadius"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Delivery Radius (km)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 5" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormDescription>
                    Enter the maximum distance you are willing to travel for delivery.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>
        
         <FormField
            control={form.control}
            name="imageFile"
            render={({ field: { onChange, value, ...rest } }) => (
              <FormItem>
                <FormLabel>Tool Image</FormLabel>
                <FormControl>
                  <Input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => onChange(e.target.files ? e.target.files[0] : null)}
                    {...rest} 
                  />
                </FormControl>
                <FormDescription>
                  Upload a clear picture of your tool.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

        <FormField
          control={form.control}
          name="dataAiHint"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Image Hint for AI</FormLabel>
              <FormControl>
                <Input placeholder="e.g., power drill" {...field} />
              </FormControl>
               <FormDescription>
                Provide one or two keywords to help our AI find better images in the future (e.g., "lawn mower", "pressure washer"). This is for internal use.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting || isUserLoading}>
            {(isSubmitting || isUserLoading) && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {isSubmitting ? "Listing Tool..." : "List My Tool"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
