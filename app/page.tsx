import Image from "next/image";
import Link from "next/link";
import { Hammer, Wrench, Repeat } from "lucide-react";

import { Button } from "@/components/ui/button";

export default async function Home() {

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <main className="flex-1">
        
        {/* Hero Section */}
        <section className="relative h-[60vh] md:h-[70vh] flex items-center justify-center text-white">
          <Image
            src="https://static.vecteezy.com/system/resources/thumbnails/005/848/781/small_2x/tools-design-over-white-background-illustration-vector.jpg"
            alt="An array of various tools"
            fill
            className="object-cover"
            priority
            data-ai-hint="tools collection"
          />
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 text-center px-4">
            <h1 className="text-4xl md:text-6xl font-headline font-bold tracking-tight">
              Share. Rent. <br /> Save. Sustain.
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-neutral-200">
              Join our community to access a wide range of tools or list your own to help others and reduce waste.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="font-bold">
                <Link href="/browse">
                  Browse Tools
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="font-bold">
                <Link href="/dashboard/list-tool">List Your Tool</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16 md:py-24 bg-secondary">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto">
                <p className="text-primary font-semibold">How It Works</p>
                <h2 className="text-3xl md:text-4xl font-headline font-bold mt-2 mb-4">
                    Simple Steps to Get Started
                </h2>
                <p className="text-muted-foreground">Our platform makes it easy to share and rent tools, fostering a community of collaboration and sustainability.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8 mt-12">
              <div className="p-8 bg-card rounded-lg border">
                <div className="p-3 bg-primary/10 rounded-full inline-block mb-4">
                  <Hammer className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold font-headline mb-2">Find Your Tool</h3>
                <p className="text-muted-foreground text-sm">
                  Browse our extensive catalog of tools available in your neighborhood. Use filters to find exactly what you need.
                </p>
              </div>
              <div className="p-8 bg-card rounded-lg border">
                 <div className="p-3 bg-primary/10 rounded-full inline-block mb-4">
                  <Wrench className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold font-headline mb-2">Rent & Use</h3>
                <p className="text-muted-foreground text-sm">
                  Contact the tool owner, arrange pickup, and enjoy using the tool for your project.
                </p>
              </div>
              <div className="p-8 bg-card rounded-lg border">
                 <div className="p-3 bg-primary/10 rounded-full inline-block mb-4">
                  <Repeat className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold font-headline mb-2">Return & Share</h3>
                <p className="text-muted-foreground text-sm">
                  Return the tool on time and consider listing your own tools to help others and earn some extra income.
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
