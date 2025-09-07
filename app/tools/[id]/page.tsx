
"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, ShieldCheck, CalendarDays, Share2, Heart, MessageSquare, Truck, MapPin, Edit } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AiFeedback } from "@/components/ai-feedback";
import { getToolById } from "@/services/tools";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { useUser } from "@/context/user-context";
import { useParams } from "next/navigation";

const reviews: any[] = [];

export default function ToolDetailPage() {
  const params = useParams();
  const [tool, setTool] = useState<Tool | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useUser();
  const toolId = params?.id as string;

  useEffect(() => {
    if (!toolId) return;
    const fetchTool = async () => {
      setIsLoading(true);
      const fetchedTool = await getToolById(toolId);
      setTool(fetchedTool);
      setIsLoading(false);
    };
    fetchTool();
  }, [toolId]);


  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  if (!tool) {
    return <div className="container mx-auto px-4 py-8">Tool not found</div>
  }

  const isOwner = user && user.uid === tool.owner?.id;
  const toolImage = tool.imageUrl || "https://placehold.co/600x400?text=No+Image+Available";

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
        {/* Left column - Images */}
        <div className="md:col-span-2">
          <div className="relative aspect-video w-full overflow-hidden rounded-lg mb-4">
            <Image
              src={toolImage}
              alt={tool.name}
              fill
              priority
              className="object-cover"
              data-ai-hint={tool.dataAiHint}
            />
          </div>
        </div>

        {/* Right column - Details & Booking */}
        <div className="md:col-span-1">
            <div className="flex justify-between items-start">
                <Badge>{tool.category}</Badge>
                <div className="flex gap-2">
                    <Button variant="ghost" size="icon"><Share2 className="w-5 h-5"/></Button>
                    <Button variant="ghost" size="icon"><Heart className="w-5 h-5"/></Button>
                </div>
            </div>
          <h1 className="text-3xl font-bold font-headline mt-2 mb-4">{tool.name}</h1>
          
          <div className="flex items-center text-sm text-muted-foreground mb-4">
            <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" /> {tool.rating} ({tool.reviews} reviews)
          </div>

          <p className="text-muted-foreground mb-6">{tool.description}</p>

            <Card className="mb-6">
                <CardContent className="pt-6 text-sm">
                    <div className="flex items-center mb-2">
                        <MapPin className="w-4 h-4 mr-3 text-muted-foreground" />
                        <span>{tool.ownerAddress}</span>
                    </div>
                    {tool.deliveryAvailable && (
                        <div className="flex items-center">
                            <Truck className="w-4 h-4 mr-3 text-muted-foreground" />
                            <span>Delivery available within {tool.deliveryRadius} km</span>
                        </div>
                    )}
                    {tool.minRentDays && (
                         <div className="flex items-center mt-2">
                            <CalendarDays className="w-4 h-4 mr-3 text-muted-foreground" />
                            <span>{tool.minRentDays} - {tool.maxRentDays} days rental</span>
                        </div>
                    )}
                </CardContent>
            </Card>
          
          <Separator />
          
          <div className="flex items-center my-6">
            <Avatar className="h-12 w-12 mr-4">
              <AvatarImage src={tool.owner?.avatarUrl} alt={tool.owner?.name} />
              <AvatarFallback>{tool.owner?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{tool.owner?.name}</p>
               <div className="flex items-center text-sm text-muted-foreground">
                 Owner
                <ShieldCheck className="w-4 h-4 ml-2 text-accent" />
              </div>
            </div>
            {!isOwner && <Button variant="outline" size="sm" className="ml-auto"><MessageSquare className="w-4 h-4 mr-2" /> Message</Button>}
          </div>

          <Card className="bg-secondary">
            <CardContent className="p-4">
              <div className="flex items-end justify-between mb-4">
                <div>
                    <p className="text-sm text-muted-foreground">Price</p>
                    <p>
                        <span className="text-3xl font-bold">₹{tool.price}</span>
                        <span className="text-muted-foreground">/day</span>
                    </p>
                </div>
                {isOwner ? (
                  <Button asChild size="lg">
                    <Link href={`/tools/${tool.id}/edit`}>
                      <Edit className="mr-2 h-4 w-4" /> Edit Listing
                    </Link>
                  </Button>
                ) : (
                  <Button size="lg">Book Now</Button>
                )}
              </div>
              <div className="flex justify-center">
                 <Calendar
                    mode="single"
                    className="rounded-md"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Reviews and AI Feedback sections */}
      <div className="grid md:grid-cols-3 gap-8 lg:gap-12 mt-12">
        <div className="md:col-span-2">
            <h2 className="text-2xl font-bold font-headline mb-4">Reviews</h2>
            <div className="space-y-6">
                {reviews.length === 0 ? (
                    <div className="text-center text-muted-foreground">No reviews yet.</div>
                ) : (
                    reviews.map(review => (
                        <div key={review.id} className="flex gap-4">
                             <Avatar>
                                <AvatarImage src={review.avatarUrl} alt={review.author} />
                                <AvatarFallback>{review.author.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <p className="font-semibold">{review.author}</p>
                                    <div className="flex">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'}`} />
                                        ))}
                                    </div>
                                </div>
                                <p className="text-muted-foreground text-sm mb-2">{review.date}</p>
                                <p>{review.comment}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
        <div className="md:col-span-1">
            <AiFeedback initialDescription={tool.description || ""} />
        </div>
      </div>
    </div>
  );
}
