import type { Prompt } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Terminal, Search, MoreHorizontal } from 'lucide-react';

const mockPrompts: Prompt[] = [
  { id: '1', title: 'Past Simple Intro', content: 'Past simple exercises about daily routines for A1 students.', createdAt: '2023-10-27' },
  { id: '2', title: 'Holiday Vocab', content: 'Vocabulary worksheet about Christmas holidays.', createdAt: '2023-10-26' },
  { id: '3', title: 'Future Tense', content: 'Create a worksheet explaining "will" vs "going to".', createdAt: '2023-10-25' },
  { id: '4', title: 'Food Reading', content: 'A simple reading comprehension about different types of food.', createdAt: '2023-10-24' },
];

export default function PromptsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">My Prompts</h1>
          <p className="text-muted-foreground">
            Manage your saved prompts for worksheet generation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search prompts..." className="pl-8 sm:w-[300px]" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mockPrompts.map((prompt) => (
          <Card key={prompt.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-semibold font-body flex items-center gap-2">
                <Terminal className="h-5 w-5" />
                {prompt.title}
              </CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Use Prompt</DropdownMenuItem>
                  <DropdownMenuItem>Edit</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground italic">
                "{prompt.content}"
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
