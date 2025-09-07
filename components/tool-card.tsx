import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Tool } from "@/types/tool";

interface ToolCardProps {
  tool: Tool;
}

export function ToolCard({ tool }: ToolCardProps) {
  const toolImage = tool.imageUrl || "https://placehold.co/600x400?text=No+Image";
  return (
    <Card className="flex flex-col overflow-hidden h-full">
      <CardHeader className="p-0">
        <div className="relative aspect-[4/3]">
          <Image
            src={toolImage}
            alt={tool.name}
            fill
            className="object-cover"
            data-ai-hint={tool.dataAiHint}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-headline mb-2">{tool.name}</CardTitle>
        <div className="flex items-center text-sm text-muted-foreground">
          <Star className="w-4 h-4 fill-primary text-primary mr-1" />
          <span>{tool.rating.toFixed(1)}</span>
          <span className="mx-1">·</span>
          <span>{tool.reviews} reviews</span>
        </div>
        <p className="text-xl font-bold mt-2">
          ₹{tool.price}
          <span className="text-sm font-normal text-muted-foreground">/day</span>
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button asChild className="w-full">
          <Link href={`/tools/${tool.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
