'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { generateWorksheetAction } from '@/app/actions';
import { exportToDocx } from '@/app/export-actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Image as ImageIcon,
  FileDown,
  Loader2,
  Sparkles,
  Key,
} from 'lucide-react';
import jsPDF from 'jspdf';
import { saveAs } from 'file-saver';


const initialState = {
  worksheet: '',
  answerKey: '',
  errors: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Worksheet
        </>
      )}
    </Button>
  );
}

export function WorksheetGenerator() {
  const [state, formAction] = useActionState(generateWorksheetAction, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Generation Failed',
        description: state.error,
        variant: 'destructive',
      });
    }
  }, [state, toast]);

  const handleExportPDF = () => {
    if (!state?.worksheet) return;
    const doc = new jsPDF();
    doc.html(state.worksheet, {
      callback: function (doc) {
        doc.save('worksheet.pdf');
      },
      x: 10,
      y: 10,
      width: 180,
      windowWidth: 800
    });
  };

  const handleExportDOCX = async () => {
    if (!state?.worksheet) return;
    try {
      const fileBuffer = await exportToDocx(state.worksheet);
      const blob = new Blob([fileBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      saveAs(blob, 'worksheet.docx');
    } catch (error) {
      console.error('Failed to export DOCX:', error);
      toast({
        title: 'Export Failed',
        description: 'Could not generate DOCX file.',
        variant: 'destructive',
      });
    }
  };

  const editorToolbar = (
    <div className="flex items-center gap-1 rounded-t-md border border-b-0 bg-muted p-2">
      <Button variant="ghost" size="icon" className="h-8 w-8"><Bold className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8"><Italic className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8"><Underline className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8"><List className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8"><ListOrdered className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8"><ImageIcon className="h-4 w-4" /></Button>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={!state?.worksheet}><FileDown className="mr-2 h-4 w-4" /> Export PDF</Button>
        <Button variant="outline" size="sm" onClick={handleExportDOCX} disabled={!state?.worksheet}><FileDown className="mr-2 h-4 w-4" /> Export DOCX</Button>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Generator Settings</CardTitle>
            <CardDescription>
              Provide a prompt and choose a template to start.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={formAction} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="prompt">Prompt</Label>
                <Textarea
                  id="prompt"
                  name="prompt"
                  placeholder="e.g., Past simple exercises about daily routines"
                  className="min-h-[120px]"
                  required
                />
                {state?.errors?.prompt && (
                  <p className="text-sm text-destructive">{state.errors.prompt}</p>
                )}
              </div>
              <SubmitButton />
            </form>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-2">
        <Tabs defaultValue="worksheet">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="worksheet"><Sparkles className="mr-2 h-4 w-4" /> Worksheet</TabsTrigger>
              {state?.answerKey && <TabsTrigger value="answer-key"><Key className="mr-2 h-4 w-4"/> Answer Key</TabsTrigger>}
            </TabsList>
            {state?.worksheet && (
                <div className="flex items-center gap-2">
                    <Button variant="outline">Save</Button>
                </div>
            )}
          </div>
          <TabsContent value="worksheet">
            <Card>
              <CardContent className="p-0">
                {editorToolbar}
                <Textarea
                  value={state?.worksheet || 'Your generated worksheet will appear here...'}
                  readOnly
                  className="min-h-[60vh] w-full rounded-t-none border-t-0 focus-visible:ring-0"
                />
              </CardContent>
            </Card>
          </TabsContent>
          {state?.answerKey && (
            <TabsContent value="answer-key">
              <Card>
                <CardContent className="p-0">
                    {editorToolbar}
                    <Textarea
                      value={state?.answerKey}
                      readOnly
                      className="min-h-[60vh] w-full rounded-t-none border-t-0 focus-visible:ring-0"
                    />
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}
