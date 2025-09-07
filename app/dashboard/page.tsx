
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DollarSign,
  Hammer,
  List,
  Mail,
  PlusCircle,
  RotateCcw,
  Star,
  Users,
  Edit,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { useUser } from "@/context/user-context";
import { getToolsByOwner } from "@/services/tools";
import type { Tool } from "@/types/tool";


const chartData: any[] = []
const chartConfig = {
  earnings: {
    label: "Earnings",
    color: "hsl(var(--primary))",
  },
}

const incomingRequests: any[] = [];
const myRentals: any[] = [];
const rentalHistory: any[] = [];


export default function DashboardPage() {
    const { user } = useUser();
    const [myTools, setMyTools] = useState<Tool[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchMyTools() {
            if (user) {
                try {
                    setIsLoading(true);
                    const tools = await getToolsByOwner(user.uid);
                    setMyTools(tools);
                } catch (error) {
                    console.error("Failed to fetch user's tools:", error);
                } finally {
                    setIsLoading(false);
                }
            } else {
              setIsLoading(false);
            }
        }

        fetchMyTools();
    }, [user]);

    const totalEarnings = myTools.reduce((acc, tool) => acc + (tool.earnings || 0), 0);


  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold font-headline">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Manage your tools and rentals all in one place.
        </p>
      </header>

      <Tabs defaultValue="lender">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="lender">
            <Hammer className="mr-2 h-4 w-4" />
            Lender View
          </TabsTrigger>
          <TabsTrigger value="borrower">
            <Users className="mr-2 h-4 w-4" />
            Borrower View
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lender" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{totalEarnings.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">Based on completed rentals</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Rentals</CardTitle>
                <Hammer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0</div>
                <p className="text-xs text-muted-foreground">0 pending requests</p>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Your Rating</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0.0</div>
                <p className="text-xs text-muted-foreground">No reviews yet</p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-6 mt-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center justify-between">
                    My Listings
                    <Button asChild variant="outline" size="sm">
                      <Link href="/dashboard/list-tool">
                        <PlusCircle className="mr-2 h-4 w-4"/> List New Tool
                      </Link>
                    </Button>
                </CardTitle>
                <CardDescription>Manage your listed tools.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Tool</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Price/Day</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center">Loading your tools...</TableCell>
                            </TableRow>
                        ) : myTools.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center">You haven't listed any tools yet.</TableCell>
                            </TableRow>
                        ) : (
                            myTools.map(tool => (
                                <TableRow key={tool.id}>
                                    <TableCell className="font-medium">{tool.name}</TableCell>
                                    <TableCell><Badge variant={tool.status === 'Available' ? 'secondary' : 'default'} className={tool.status === 'Available' ? '' : 'bg-accent text-accent-foreground'}>{tool.status}</Badge></TableCell>
                                    <TableCell>₹{tool.price.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">
                                        <Button asChild variant="outline" size="sm">
                                            <Link href={`/tools/${tool.id}/edit`}>
                                                <Edit className="mr-2 h-4 w-4" /> Edit
                                            </Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">Incoming Requests</CardTitle>
                <CardDescription>Respond to new rental requests.</CardDescription>
              </CardHeader>
              <CardContent>
                 <div className="space-y-4">
                     {incomingRequests.length === 0 ? (
                        <div className="text-center text-muted-foreground">No incoming requests.</div>
                     ) : (
                        incomingRequests.map((req) => (
                            <div key={req.tool} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                                <div>
                                   <p className="font-medium">{req.tool}</p>
                                   <p className="text-sm text-muted-foreground">From {req.borrower} for {req.dates}</p>
                                </div>
                                <div className="flex gap-2">
                                   <Button size="sm">Accept</Button>
                                   <Button size="sm" variant="ghost">Decline</Button>
                                </div>
                            </div>
                        ))
                     )}
                 </div>
              </CardContent>
            </Card>
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="font-headline">Earnings Overview</CardTitle>
                <CardDescription>Your rental earnings will appear here.</CardDescription>
              </CardHeader>
              <CardContent className="pl-2">
                {chartData.length === 0 ? (
                    <div className="flex items-center justify-center h-[250px] text-muted-foreground">No earnings data to display.</div>
                ) : (
                 <ChartContainer config={chartConfig} className="h-[250px] w-full">
                  <BarChart accessibilityLayer data={chartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                      tickFormatter={(value) => value.slice(0, 3)}
                    />
                    <YAxis
                       tickLine={false}
                       axisLine={false}
                       tickMargin={10}
                       tickFormatter={(value) => `₹${value}`}
                    />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                    <Bar dataKey="earnings" fill="var(--color-earnings)" radius={4} />
                  </BarChart>
                </ChartContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="borrower" className="mt-6">
           <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center"><List className="mr-2"/> My Current Rentals</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Tool</TableHead>
                            <TableHead>Owner</TableHead>
                            <TableHead>Return Date</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {myRentals.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center">You have no active rentals.</TableCell>
                            </TableRow>
                        ) : (
                            myRentals.map(rental => (
                                 <TableRow key={rental.tool}>
                                    <TableCell className="font-medium">{rental.tool}</TableCell>
                                    <TableCell>{rental.owner}</TableCell>
                                    <TableCell>{rental.returnDate}</TableCell>
                                    <TableCell><Button variant="outline" size="sm"><Mail className="mr-2 h-4 w-4" /> Message</Button></TableCell>
                                 </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center"><RotateCcw className="mr-2"/> Rental History</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Tool</TableHead>
                            <TableHead>Dates</TableHead>
                            <TableHead>Cost</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rentalHistory.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center">Your rental history is empty.</TableCell>
                            </TableRow>
                        ) : (
                            rentalHistory.map(rental => (
                                <TableRow key={rental.tool}>
                                    <TableCell className="font-medium">{rental.tool}</TableCell>
                                    <TableCell>{rental.dates}</TableCell>
                                    <TableCell>₹{rental.cost.toFixed(2)}</TableCell>
                                    <TableCell className="flex gap-2">
                                        <Button variant="outline" size="sm">Rent Again</Button>
                                        <Button variant="ghost" size="sm"><Star className="mr-2 h-4 w-4" /> Leave Review</Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
              </CardContent>
            </Card>
           </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
