import { List, LayoutGrid, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToolCard } from "@/components/tool-card";
import { getTools } from "@/services/tools";
import type { Tool } from "@/types/tool";


export default async function BrowsePage() {
  const tools = await getTools();

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold font-headline">Browse Tools</h1>
        <p className="text-muted-foreground mt-2">
          Find the right tool for your next project.
        </p>
      </header>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 p-4 border rounded-lg bg-card">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder="Search for tools..." className="pl-10" />
        </div>
        <div className="grid grid-cols-2 md:flex gap-4">
          <Select>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="power-tools">Power Tools</SelectItem>
              <SelectItem value="gardening">Gardening</SelectItem>
              <SelectItem value="cleaning">Cleaning</SelectItem>
              <SelectItem value="ladders">Ladders</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="rating">Highest Rating</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="hidden md:flex items-center gap-2">
            <Button variant="outline" size="icon" className="bg-accent text-accent-foreground">
                <LayoutGrid className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
                <List className="h-5 w-5" />
            </Button>
        </div>
      </div>

      {/* Tool Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {tools.map((tool: Tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </div>
  );
}
