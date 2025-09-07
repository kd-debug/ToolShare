
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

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
import { getToolById, updateTool, deleteTool } from "@/services/tools";
import type { Tool } from "@/types/tool";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const formSchema = z.object({
  name: z.string().min(3, "Tool name must be at least 3 characters."),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters.")
    .max(500, "Description must be less than 500 characters."),
  category: z.string({ required_error: "Please select a category." }),
  price: z.coerce.number().min(1, "Price must be a positive number."),
  imageFile: z.instanceof(File).optional(),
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

function DeliveryRadiusInput({ control }: { control: any }) {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);
    
    if (!isClient) {
        return null;
    }

    const deliveryAvailable = form.watch("deliveryAvailable");

    if (!deliveryAvailable) {
        return null;
    }

    return (
        <FormField
            control={control}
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
    );
}


export default function EditToolPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { user } = useUser();
  const [tool, setTool] = useState<Tool | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const toolId = params?.id as string;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      dataAiHint: "",
      minRentDays: 1,
      maxRentDays: 7,
      ownerAddress: "",
      deliveryAvailable: false,
      deliveryRadius: 0,
    },
  });

  useEffect(() => {
    if (!toolId) return;
    const fetchTool = async () => {
      try {
        const fetchedTool = await getToolById(toolId);
        if (fetchedTool) {
          setTool(fetchedTool);
          form.reset({
            name: fetchedTool.name,
            description: fetchedTool.description,
            category: fetchedTool.category,
            price: fetchedTool.price,
            dataAiHint: fetchedTool.dataAiHint,
            minRentDays: fetchedTool.minRentDays,
            maxRentDays: fetchedTool.maxRentDays,
            ownerAddress: fetchedTool.ownerAddress,
            deliveryAvailable: fetchedTool.deliveryAvailable,
            deliveryRadius: fetchedTool.deliveryRadius ?? 0,
          });
          
          if (user && fetchedTool.owner?.id !== user.uid) {
            toast({
              variant: "destructive",
              title: "Unauthorized",
              description: "You are not the owner of this tool.",
            });
            router.push(`/tools/${toolId}`);
          }
        } else {
          toast({
            variant: "destructive",
            title: "Tool not found",
            description: "Could not find the tool you are trying to edit.",
          });
          router.push("/dashboard");
        }
      } catch (error) {
        console.error("Failed to fetch tool:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load tool data.",
        });
        router.push("/dashboard");
      } finally {
        setIsLoading(false);
      }
    };

    if (user !== undefined) { 
      fetchTool();
    }
  }, [toolId, form, router, toast, user]);

  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !tool) return;

    try {
      await updateTool(tool.id, values);
      toast({
        title: "Tool Updated!",
        description: "Your tool details have been successfully saved.",
      });
      router.push(`/tools/${tool.id}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message,
      });
    }
  }

  async function handleDeleteTool() {
    if (!tool) return;
    setIsDeleting(true);
    try {
      await deleteTool(tool.id);
      toast({
        title: "Tool Deleted",
        description: "Your tool has been removed from the platform.",
      });
      router.push("/dashboard");
    } catch (error: any) {
      setIsDeleting(false);
      toast({
        variant: "destructive",
        title: "Deletion Failed",
        description: error.message,
      });
    }
  }
  
  if (isLoading || !tool) {
    return (
       <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-48 mb-4" />
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
            <div className="grid grid-cols-2 gap-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Tool
      </Button>
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">Edit Your Tool</CardTitle>
          <CardDescription>
            Update the details for your tool listing below.
          </CardDescription>
        </CardHeader>
        <CardContent>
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

                <DeliveryRadiusInput control={form.control} />
              </div>
              
               <FormField
                  control={form.control}
                  name="imageFile"
                  render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Update Tool Image (Optional)</FormLabel>
                      <FormControl>
                        <Input 
                          type="file" 
                          accept="image/*"
                          onChange={(e) => onChange(e.target.files ? e.target.files[0] : null)}
                          {...rest} 
                        />
                      </FormControl>
                      <FormDescription>
                        Upload a new picture if you want to replace the current one.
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
              
              <CardFooter className="flex justify-between p-0 pt-6">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" type="button" disabled={isDeleting}>
                      {isDeleting ? (<Loader2 className="mr-2 h-4 w-4 animate-spin" />) : (<Trash2 className="mr-2 h-4 w-4" />)}
                       Delete Tool
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete your
                        tool listing from our servers.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDeleteTool}
                        disabled={isDeleting}
                      >
                        {isDeleting ? "Deleting..." : "Yes, delete tool"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isSubmitting ? "Saving Changes..." : "Save Changes"}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
