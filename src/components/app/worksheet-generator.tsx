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
  Palette,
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

  const worksheetRef = useRef<HTMLDivElement>(null);
  const answerKeyRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Generation Failed',
        description: state.error,
        variant: 'destructive',
      });
    }
    if (state?.worksheet) {
      setWorksheetContent(state.worksheet.replace(/\n/g, '<br />'));
    }
    if (state?.answerKey) {
      setAnswerKeyContent(state.answerKey.replace(/\n/g, '<br />'));
    }
  }, [state, toast]);

  const handleExportPDF = () => {
    const activeRef = activeTab === 'worksheet' ? worksheetRef : answerKeyRef;
    if (!activeRef.current) return;
    const content = activeRef.current.innerText;
    const doc = new jsPDF();
    const splitText = doc.splitTextToSize(content, 180);
    doc.text(splitText, 10, 10);
    doc.save(`${activeTab}.pdf`);
  };

  const handleExportDOCX = async () => {
    const activeRef = activeTab === 'worksheet' ? worksheetRef : answerKeyRef;
    if (!activeRef.current) return;
    try {
      const htmlContent = `<html><body>${activeRef.current.innerHTML}</body></html>`;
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

  const applyFormatting = (command: string) => {
    document.execCommand(command, false);
  };
  
  const applyTextColor = (color: string) => {
    document.execCommand('foreColor', false, color);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result;
        if (typeof dataUrl === 'string') {
          document.execCommand('insertImage', false, dataUrl);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const editorToolbar = (
    <div className="flex items-center gap-1 rounded-t-md border border-b-0 bg-muted p-2">
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('bold')}><Bold className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('italic')}><Italic className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('underline')}><Underline className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('insertUnorderedList')}><List className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('insertOrderedList')}><ListOrdered className="h-4 w-4" /></Button>
      <div className="relative h-8 w-8 flex items-center justify-center">
        <label htmlFor="color-picker" className="cursor-pointer">
          <Palette className="h-4 w-4" />
        </label>
        <input 
          id="color-picker"
          type="color"
          className="absolute opacity-0 w-full h-full cursor-pointer"
          onChange={(e) => applyTextColor(e.target.value)}
        />
      </div>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => fileInputRef.current?.click()}><ImageIcon className="h-4 w-4" /></Button>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageUpload}
        className="hidden"
        accept="image/*"
      />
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
                <div
                  ref={worksheetRef}
                  contentEditable
                  dangerouslySetInnerHTML={{ __html: worksheetContent || 'Your generated worksheet will appear here...' }}
                  className="worksheet-editor min-h-[60vh] w-full rounded-md rounded-t-none border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </CardContent>
            </Card>
          </TabsContent>
          {state?.answerKey && (
            <TabsContent value="answer-key">
              <Card>
                <CardContent className="p-0">
                    {editorToolbar}
                    <div
                      ref={answerKeyRef}
                      contentEditable
                      dangerouslySetInnerHTML={{ __html: answerKeyContent }}
                      className="worksheet-editor min-h-[60vh] w-full rounded-md rounded-t-none border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
