import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpRight, CreditCard, Activity } from 'lucide-react';
import Link from 'next/link';

const recentWorksheets = [
  { id: '1', title: 'Past Simple Tense Practice', date: '2023-10-26', status: 'Completed' },
  { id: '2', title: 'Vocabulary: Kitchen Utensils', date: '2023-10-25', status: 'Completed' },
  { id: '3', title: 'Reading: A Day at the Beach', date: '2023-10-24', status: 'Completed' },
  { id: '4', title: 'Grammar: Present Continuous', date: '2023-10-22', status: 'Completed' },
];

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Remaining Credits</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">184</div>
            <p className="text-xs text-muted-foreground">
              Credits reset in 22 days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Subscription</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Monthly Plan</div>
            <p className="text-xs text-muted-foreground">
              Renews on November 18, 2023
            </p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center">
          <div className="grid gap-2">
            <CardTitle>Recent Worksheets</CardTitle>
            <CardDescription>
              A list of your recently generated worksheets.
            </CardDescription>
          </div>
          <Button asChild size="sm" className="ml-auto gap-1">
            <Link href="/worksheets">
              View All
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentWorksheets.map((ws) => (
                <TableRow key={ws.id}>
                  <TableCell>
                    <div className="font-medium">{ws.title}</div>
                  </TableCell>
                  <TableCell className="text-right">{ws.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
