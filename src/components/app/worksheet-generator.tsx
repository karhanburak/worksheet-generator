'use client';

import { useActionState, useEffect, useState, useRef, type RefObject } from 'react';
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
  worksheet: undefined,
  answerKey: undefined,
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

  const [worksheetContent, setWorksheetContent] = useState('');
  const [answerKeyContent, setAnswerKeyContent] = useState('');
  const [activeTab, setActiveTab] = useState('worksheet');

  const worksheetRef = useRef<HTMLTextAreaElement>(null);
  const answerKeyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Generation Failed',
        description: state.error,
        variant: 'destructive',
      });
    }
    if (state?.worksheet) {
      setWorksheetContent(state.worksheet);
    }
    if (state?.answerKey) {
      setAnswerKeyContent(state.answerKey);
    }
  }, [state, toast]);

  const handleExportPDF = () => {
    const content = activeTab === 'worksheet' ? worksheetContent : answerKeyContent;
    if (!content) return;
    const doc = new jsPDF();
    // Use splitTextToSize to handle long lines and prevent overflow
    const splitText = doc.splitTextToSize(content, 180);
    doc.text(splitText, 10, 10);
    doc.save(`${activeTab}.pdf`);
  };

  const handleExportDOCX = async () => {
    const content = activeTab === 'worksheet' ? worksheetContent : answerKeyContent;
    if (!content) return;
    try {
      // Basic HTML conversion for DOCX
      const htmlContent = `<html><body><pre>${content}</pre></body></html>`;
      const fileBuffer = await exportToDocx(htmlContent);
      const blob = new Blob([fileBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      saveAs(blob, `${activeTab}.docx`);
    } catch (error) {
      console.error('Failed to export DOCX:', error);
      toast({
        title: 'Export Failed',
        description: 'Could not generate DOCX file.',
        variant: 'destructive',
      });
    }
  };

  const applyFormatting = (wrapper: string) => {
    const activeRef = activeTab === 'worksheet' ? worksheetRef : answerKeyRef;
    const setContent = activeTab === 'worksheet' ? setWorksheetContent : setAnswerKeyContent;
    
    const textarea = activeRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = textarea.value.substring(start, end);
      const newText = `${textarea.value.substring(0, start)}${wrapper}${selectedText}${wrapper}${textarea.value.substring(end)}`;
      setContent(newText);
      // Focus and re-select for better user experience
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + wrapper.length, end + wrapper.length);
      }, 0);
    }
  };

  const handleBold = () => applyFormatting('**');
  const handleItalic = () => applyFormatting('_');
  const handleUnderline = () => applyFormatting('__');

  const editorToolbar = (
    <div className="flex items-center gap-1 rounded-t-md border border-b-0 bg-muted p-2">
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleBold}><Bold className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleItalic}><Italic className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleUnderline}><Underline className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" disabled><List className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" disabled><ListOrdered className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" disabled><ImageIcon className="h-4 w-4" /></Button>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={!worksheetContent}><FileDown className="mr-2 h-4 w-4" /> Export PDF</Button>
        <Button variant="outline" size="sm" onClick={handleExportDOCX} disabled={!worksheetContent}><FileDown className="mr-2 h-4 w-4" /> Export DOCX</Button>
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
                  placeholder="e.g., A plain text grammar worksheet about past simple tense."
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
        <Tabs defaultValue="worksheet" value={activeTab} onValueChange={setActiveTab}>
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="worksheet"><Sparkles className="mr-2 h-4 w-4" /> Worksheet</TabsTrigger>
              {state?.answerKey && <TabsTrigger value="answer-key"><Key className="mr-2 h-4 w-4"/> Answer Key</TabsTrigger>}
            </TabsList>
            {worksheetContent && (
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
                  ref={worksheetRef}
                  value={worksheetContent || 'Your generated worksheet will appear here...'}
                  onChange={(e) => setWorksheetContent(e.target.value)}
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
                      ref={answerKeyRef}
                      value={answerKeyContent}
                      onChange={(e) => setAnswerKeyContent(e.target.value)}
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
