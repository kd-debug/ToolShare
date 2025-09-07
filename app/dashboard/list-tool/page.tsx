import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ListToolForm } from "@/components/list-tool-form";

export default function ListToolPage() {
  return (
    <div className="container mx-auto px-4 py-8">
       <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">List Your Tool</CardTitle>
          <CardDescription>
            Fill out the details below to make your tool available for rent.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ListToolForm />
        </CardContent>
      </Card>
    </div>
  );
}
