
'use client';

import { useActionState, useEffect, useState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { generateWorksheetAction } from '@/app/actions';
import { exportToDocx } from '@/app/export-actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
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
  Baseline,
  UploadCloud,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { saveAs } from 'file-saver';
import { cn } from '@/lib/utils';
import './worksheet-generator.css';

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

  const [prompt, setPrompt] = useState('');
  const [worksheetContent, setWorksheetContent] = useState('');
  const [answerKeyContent, setAnswerKeyContent] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoFileName, setLogoFileName] = useState('');
  const [activeTab, setActiveTab] = useState('worksheet');
  const [isDragging, setIsDragging] = useState(false);

  const worksheetRef = useRef<HTMLDivElement>(null);
  const answerKeyRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const supportedLogoFormats = ['image/jpeg', 'image/png', 'image/webp'];

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Generation Failed',
        description: state.error,
        variant: 'destructive',
      });
    }
    
    const formatContent = (content: string) => {
      if (!content) return '';
      const lines = content.split('\n');
      const mainTitle = lines.length > 0 ? `<div class="main-title">${lines[0]}</div>` : '';
    
      const restOfContent = lines.slice(1).map(line => {
        if (line.trim() === line.trim().toUpperCase() && line.trim() !== '') {
          return `<div class="section-title">${line}</div>`;
        }
        if (/^[A-Z]\.\s/.test(line)) {
          return `<div class="exercise-instruction">${line}</div>`;
        }
        return `<div>${line || '<br>'}</div>`;
      }).join('');
    
      return mainTitle + restOfContent;
    };

    let finalWorksheetContent = state?.worksheet ? formatContent(state.worksheet) : '';
    let finalAnswerKeyContent = state?.answerKey ? formatContent(state.answerKey) : '';

    setWorksheetContent(finalWorksheetContent);
    setAnswerKeyContent(finalAnswerKeyContent);

  }, [state, toast]);

  const processLogoFile = (file: File) => {
    if (!supportedLogoFormats.includes(file.type)) {
      toast({
        title: "Invalid File Format",
        description: "Please upload a JPG, PNG, or WEBP file.",
        variant: "destructive",
      });
      return;
    }
    setLogoFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result;
      if (typeof dataUrl === 'string') {
        const img = new Image();
        img.onload = () => {
          if (img.height > 120) {
            const canvas = document.createElement('canvas');
            const newHeight = 120;
            const newWidth = (img.width / img.height) * newHeight;
            canvas.width = newWidth;
            canvas.height = newHeight;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, newWidth, newHeight);
            const resizedDataUrl = canvas.toDataURL(file.type);
            setLogoUrl(resizedDataUrl);
          } else {
            setLogoUrl(dataUrl);
          }
        };
        img.src = dataUrl;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processLogoFile(file);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processLogoFile(file);
    }
  };

  const handleExportPDF = async () => {
    const input = activeTab === 'worksheet' ? worksheetRef.current : answerKeyRef.current;
    if (!input) return;

    // --- 1. SETUP PDF & MARGINS ---
    const pdf = new jsPDF('p', 'pt', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const margin = 40;

    // --- 2. PREPARE FOR CAPTURE ---
    const originalStyle = {
      width: input.style.width,
      padding: input.style.padding,
      boxSizing: input.style.boxSizing
    };
    
    // Set styles to create a full-width container with padding for margins
    input.style.boxSizing = 'border-box';
    input.style.width = `${pdfWidth}pt`;
    input.style.padding = `${margin}pt`;

    // --- 3. CAPTURE WITH HTML2CANVAS ---
    const canvas = await html2canvas(input, {
      scale: 2,
      useCORS: true,
      width: input.scrollWidth,
      height: input.scrollHeight,
      windowWidth: input.scrollWidth,
      windowHeight: input.scrollHeight,
    });
    
    // --- 4. RESTORE ORIGINAL STYLES ---
    input.style.width = originalStyle.width;
    input.style.padding = originalStyle.padding;
    input.style.boxSizing = originalStyle.boxSizing;

    // --- 5. SLICE & ADD TO PDF ---
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const scaleFactor = pdfWidth / canvasWidth;
    const pageHeightOnCanvas = pdfHeight / scaleFactor;
    
    let yPositionOnCanvas = 0;
    let pageCount = 0;
    while (yPositionOnCanvas < canvasHeight) {
      pageCount++;
      if (pageCount > 1) {
        pdf.addPage();
      }
      const sliceHeight = Math.min(pageHeightOnCanvas, canvasHeight - yPositionOnCanvas);
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvasWidth;
      pageCanvas.height = sliceHeight;
      const pageCtx = pageCanvas.getContext('2d');

      if (pageCtx) {
        // Copy the slice from the master canvas
        pageCtx.drawImage(canvas, 0, yPositionOnCanvas, canvasWidth, sliceHeight, 0, 0, canvasWidth, sliceHeight);
        
        // Add the slice as a full-page image. The margins are baked in.
        pdf.addImage(pageCanvas, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      }
      yPositionOnCanvas += pageHeightOnCanvas;
    }

    // --- 6. ADD PAGE NUMBERS ---
    const totalPages = pdf.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(9);
      pdf.setTextColor('#888888');
      const pageNumText = `Page ${i} of ${totalPages}`;
      const textWidth = pdf.getStringUnitWidth(pageNumText) * pdf.getFontSize() / pdf.internal.scaleFactor;
      const x = (pdfWidth - textWidth) / 2; // Centered
      const y = pdfHeight - (margin / 2);   // Positioned within the bottom margin area
      pdf.text(pageNumText, x, y);
    }

    // --- 7. SAVE ---
    pdf.save(`${activeTab}.pdf`);
  };

  const handleExportDOCX = async () => {
    const activeRef = activeTab === 'worksheet' ? worksheetRef : answerKeyRef;
    if (!activeRef.current) return;
    try {
      let contentToExport = activeRef.current.innerHTML;
      if (institutionName) {
        contentToExport += `<div style="text-align: center; font-size: 8pt;"><p>© ${new Date().getFullYear()} ${institutionName}. All rights reserved.</p><p>This worksheet is intended for educational use only. Unauthorized duplication is prohibited.</p></div>`;
      }

      const htmlContent = `<html><head><style>.main-title { font-size: 16pt; margin-bottom: 20px; } .exercise-instruction { font-weight: bold; } body { font-family: Helvetica, Arial, sans-serif; font-size: 11pt; }</style></head><body>${contentToExport}</body></html>`;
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

  const applyFontSize = (size: string) => {
    document.execCommand('fontSize', false, size);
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
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('justifyLeft')}><AlignLeft className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('justifyCenter')}><AlignCenter className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('justifyRight')}><AlignRight className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('justifyFull')}><AlignJustify className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('insertUnorderedList')}><List className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => applyFormatting('insertOrderedList')}><ListOrdered className="h-4 w-4" /></Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Baseline className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => applyFontSize('1')}>Extra Small</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => applyFontSize('2')}>Small</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => applyFontSize('3')}>Normal</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => applyFontSize('4')}>Large</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => applyFontSize('5')}>Extra Large</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => applyFontSize('6')}>Huge</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => applyFontSize('7')}>Maximum</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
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

  const getFullHtml = (content: string) => {
    let html = '';
    if (logoUrl) {
      html += `<div class="worksheet-logo-container"><img src="${logoUrl}" alt="School Logo" /></div>`;
    }
    html += `<div class="worksheet-student-info">Full Name: ____________________<br>Date: ____________________</div>`;
    html += content;
    if (institutionName) {
      html += `<div class="worksheet-footer"><p>© ${new Date().getFullYear()} ${institutionName}. All rights reserved.</p><p>This worksheet is intended for educational use only. Unauthorized duplication is prohibited.</p></div>`;
    }
    return html;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Generator Settings</CardTitle>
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
                  maxLength={1000}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
                 <p className="text-sm text-muted-foreground text-right">{prompt.length} / 1000</p>
                {state?.errors?.prompt && (
                  <p className="text-sm text-destructive">{state.errors.prompt}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="institution">Institution Name (Optional)</Label>
                <Input
                  id="institution"
                  name="institution"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="e.g., XYZ Language School"
                />
              </div>
              <div className="grid gap-2">
                <Label>School Logo (Optional)</Label>
                <div
                  className={cn(
                    "flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted",
                    { "border-primary": isDragging }
                  )}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => logoInputRef.current?.click()}
                >
                  {logoFileName ? (
                    <div className="flex flex-col items-center justify-center text-center">
                      <p className="font-semibold text-sm">{logoFileName}</p>
                      <Button
                        variant="link"
                        size="sm"
                        className="text-destructive h-auto p-0 mt-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLogoUrl('');
                          setLogoFileName('');
                          if (logoInputRef.current) {
                            logoInputRef.current.value = '';
                          }
                        }}>
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                      <p className="mb-2 text-sm text-center text-muted-foreground">
                        <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">PNG, JPG, JPEG or WEBP</p>
                    </div>
                  )}
                  <Input
                    id="logo"
                    name="logo"
                    type="file"
                    className="hidden"
                    ref={logoInputRef}
                    onChange={handleLogoChange}
                    accept={supportedLogoFormats.join(',')}
                  />
                </div>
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
              {state?.answerKey && <TabsTrigger value="answer-key"><Key className="mr-2 h-4 w-4" /> Answer Key</TabsTrigger>}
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
                <div className="worksheet-editor">
                  <div
                    ref={worksheetRef}
                    contentEditable
                    suppressContentEditableWarning={true}
                    className="worksheet-content"
                    dangerouslySetInnerHTML={{ __html: getFullHtml(worksheetContent) || 'Your generated worksheet will appear here...' }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {state?.answerKey && (
            <TabsContent value="answer-key">
              <Card>
                <CardContent className="p-0">
                  {editorToolbar}
                  <div className="worksheet-editor">
                    <div
                      ref={answerKeyRef}
                      contentEditable
                      suppressContentEditableWarning={true}
                      className="worksheet-content"
                      dangerouslySetInnerHTML={{ __html: getFullHtml(answerKeyContent) }}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}
