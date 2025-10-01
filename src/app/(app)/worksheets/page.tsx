import type { Worksheet } from '@/lib/types';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FileText, Search, ListFilter, MoreHorizontal, FileUp, Copy } from 'lucide-react';

const mockWorksheets: Worksheet[] = [
  { id: '1', title: 'Past Simple Practice', createdAt: '2023-10-27', subject: 'Grammar' },
  { id: '2', title: 'Daily Routines Vocabulary', createdAt: '2023-10-26', subject: 'Vocabulary' },
  { id: '3', title: 'Reading Comprehension: My City', createdAt: '2023-10-25', subject: 'Reading' },
  { id: '4', title: 'Present Perfect Exercises', createdAt: '2023-10-24', subject: 'Grammar' },
  { id: '5', title: 'Writing about Hobbies', createdAt: '2023-10-23', subject: 'Writing' },
  { id: '6', title: 'Kitchen Items Flashcards', createdAt: '2023-10-22', subject: 'Vocabulary' },
];

export default function WorksheetsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">My Worksheets</h1>
          <p className="text-muted-foreground">
            Browse and manage your saved worksheets.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search worksheets..." className="pl-8 sm:w-[300px]" />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                <ListFilter className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only">Filter</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Grammar</DropdownMenuItem>
              <DropdownMenuItem>Vocabulary</DropdownMenuItem>
              <DropdownMenuItem>Reading</DropdownMenuItem>
              <DropdownMenuItem>Writing</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockWorksheets.map((worksheet) => (
          <Card key={worksheet.id}>
            <CardHeader>
              <CardTitle className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-muted p-3 rounded-md flex items-center justify-center">
                        <FileText className="w-6 h-6" />
                    </div>
                    <span className="font-semibold font-body">{worksheet.title}</span>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Edit</DropdownMenuItem>
                    <DropdownMenuItem>
                      <Copy className="mr-2 h-4 w-4" />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <FileUp className="mr-2 h-4 w-4" />
                      Export
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive">
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Type: {worksheet.subject}
              </p>
            </CardContent>
            <CardFooter className="text-sm text-muted-foreground">
              Created on {worksheet.createdAt}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
