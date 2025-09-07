import Link from "next/link";
import { Wrench, Twitter, Facebook, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand and Socials */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center space-x-2">
               <div className="p-2 bg-foreground rounded-md">
                <Wrench className="h-5 w-5 text-background" />
              </div>
              <span className="font-bold font-headline text-lg text-foreground">
                ToolShare
              </span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Share tools, build community.
            </p>
            <div className="flex gap-4 mt-2">
                <Link href="#" className="text-muted-foreground hover:text-primary"><Twitter className="h-5 w-5"/></Link>
                <Link href="#" className="text-muted-foreground hover:text-primary"><Facebook className="h-5 w-5"/></Link>
                <Link href="#" className="text-muted-foreground hover:text-primary"><Instagram className="h-5 w-5"/></Link>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-headline font-semibold text-foreground mb-4">Platform</h4>
            <ul className="space-y-2">
              <li><Link href="/browse" className="text-sm text-muted-foreground hover:text-primary">Browse Tools</Link></li>
              <li><Link href="/dashboard" className="text-sm text-muted-foreground hover:text-primary">Dashboard</Link></li>
              <li><Link href="/dashboard/list-tool" className="text-sm text-muted-foreground hover:text-primary">List a Tool</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-headline font-semibold text-foreground mb-4">Company</h4>
            <ul className="space-y-2">
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">About Us</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Contact</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">FAQ</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Terms of Service</Link></li>
            </ul>
          </div>
          
           <div>
            <h4 className="font-headline font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-2">
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Privacy Policy</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Cookie Policy</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Trust & Safety</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t">
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} ToolShare. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
