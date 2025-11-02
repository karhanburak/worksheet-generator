
'use client';

import { useActionState, useEffect, useState, useRef, useCallback } from 'react';
import { useFormStatus } from 'react-dom';
import { generateWorksheetAction } from '@/app/actions';
import { exportToDocx } from '@/app/export-actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

const Page = ({ htmlContent, pageNumber, onContentChange }) => {
    return (
        <div className="worksheet-page">
            <div 
                className="worksheet-content-host"
                contentEditable
                suppressContentEditableWarning
                onInput={(e) => onContentChange(e.currentTarget.innerHTML, pageNumber - 1)}
                dangerouslySetInnerHTML={{ __html: htmlContent }}
            />
            <div className="page-background-number">{pageNumber}</div>
        </div>
    );
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating...</> : <><Sparkles className="mr-2 h-4 w-4" />Generate Worksheet</>}
    </Button>
  );
}

export function WorksheetGenerator() {
  const [state, formAction] = useActionState(generateWorksheetAction, initialState);
  const { toast } = useToast();

  const [prompt, setPrompt] = useState('');
  const [worksheetPages, setWorksheetPages] = useState(['']);
  const [answerKeyPages, setAnswerKeyPages] = useState(['']);
  const [institutionName, setInstitutionName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoFileName, setLogoFileName] = useState('');
  const [activeTab, setActiveTab] = useState('worksheet');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const supportedLogoFormats = ['image/jpeg', 'image/png', 'image/webp'];

  const getFullHtmlForPage = (content: string, isFirstPage: boolean) => {
    let header = '';
    if (isFirstPage) {
        if (logoUrl) header += `<div class="worksheet-logo-container"><img src="${logoUrl}" alt="School Logo" /></div>`;
        header += `<div class="worksheet-student-info">Full Name: ____________________<br>Date: ____________________</div>`;
    }
    return header + content;
  };

  const getFullHtmlForExport = (pages: string[]) => {
    let fullHtml = pages.map((pageContent, index) => {
        let pageHtml = getFullHtmlForPage(pageContent, index === 0);
        if (index === pages.length - 1 && institutionName) {
            pageHtml += `<div class="worksheet-footer"><p>© ${new Date().getFullYear()} ${institutionName}. All rights reserved.</p><p>This worksheet is intended for educational use only. Unauthorized duplication is prohibited.</p></div>`;
        }
        return `<div style="page-break-after: always; height: 29.7cm; width: 21cm; padding: 1.5cm;">${pageHtml}</div>`;
    }).join('');
    return `<html><head><style>.main-title { font-size: 16pt; margin-bottom: 20px; } .exercise-instruction { font-weight: bold; } body { font-family: Helvetica, Arial, sans-serif; font-size: 11pt; } .worksheet-footer { text-align: center; font-size: 8pt; color: #6c757d; padding-top: 1cm; }</style></head><body>${fullHtml}</body></html>`;
  };

  useEffect(() => {
    if (state?.error) {
      toast({ title: 'Generation Failed', description: state.error, variant: 'destructive' });
    }

    const paginateHtml = (html: string): string[] => {
        const PAGE_TARGET_HEIGHT = 1050; // A4 height in pixels, with buffer

        // Create a correctly styled off-screen container for all content
        const sourceContainer = document.createElement('div');
        sourceContainer.style.width = '21cm';
        sourceContainer.style.padding = '1.5cm';
        sourceContainer.style.position = 'absolute';
        sourceContainer.style.left = '-9999px'; // Render off-screen
        sourceContainer.style.fontFamily = 'Helvetica, Arial, sans-serif';
        sourceContainer.style.fontSize = '11pt';
        sourceContainer.style.lineHeight = '1.6';
        sourceContainer.innerHTML = html;
        document.body.appendChild(sourceContainer);

        const allElements = Array.from(sourceContainer.childNodes) as HTMLElement[];
        const pages: string[] = [];
        let currentPageElements: HTMLElement[] = [];

        // Create a second off-screen container for measuring page-by-page
        const testContainer = document.createElement('div');
        testContainer.style.width = '21cm';
        testContainer.style.padding = '1.5cm';
        testContainer.style.position = 'absolute';
        testContainer.style.left = '-9999px';
        testContainer.style.fontFamily = 'Helvetica, Arial, sans-serif';
        testContainer.style.fontSize = '11pt';
        testContainer.style.lineHeight = '1.6';
        document.body.appendChild(testContainer);

        allElements.forEach(el => {
            currentPageElements.push(el);
            testContainer.innerHTML = currentPageElements.map(e => e.outerHTML).join('');

            if (testContainer.scrollHeight > PAGE_TARGET_HEIGHT) {
                if (currentPageElements.length > 1) {
                    const lastElement = currentPageElements.pop() as HTMLElement;
                    pages.push(currentPageElements.map(e => e.outerHTML).join(''));
                    currentPageElements = [lastElement];
                } else {
                    pages.push(currentPageElements.map(e => e.outerHTML).join(''));
                    currentPageElements = [];
                }
            }
        });

        if (currentPageElements.length > 0) {
            pages.push(currentPageElements.map(e => e.outerHTML).join(''));
        }

        // Cleanup off-screen elements
        document.body.removeChild(sourceContainer);
        document.body.removeChild(testContainer);

        return pages.length > 0 ? pages : [''];
    };


    const formatAndPaginateContent = (content: string) => {
        if (!content) return [''];
        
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

        const fullHtml = mainTitle + restOfContent;

        return paginateHtml(fullHtml);
    };

    if(state?.worksheet) {
        setWorksheetPages(formatAndPaginateContent(state.worksheet));
    }
    if(state?.answerKey) {
        setAnswerKeyPages(formatAndPaginateContent(state.answerKey));
    }

  }, [state, toast, logoUrl]);

  const handlePageContentChange = (newContent: string, pageIndex: number) => {
      const updater = activeTab === 'worksheet' ? setWorksheetPages : setAnswerKeyPages;
      updater(currentPages => {
          const newPages = [...currentPages];
          const headerRegex = /<div class="worksheet-logo-container">.*<\/div>|<div class="worksheet-student-info">.*<\/div>/g;
          newPages[pageIndex] = newContent.replace(headerRegex, '');
          return newPages;
      });
  };

  const processLogoFile = (file: File) => {
    if (!supportedLogoFormats.includes(file.type)) {
      toast({ title: "Invalid File Format", description: "Please upload a JPG, PNG, or WEBP file.", variant: "destructive" });
      return;
    }
    setLogoFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const img = new Image();
        img.onload = () => {
            if (img.height > 120) {
                const canvas = document.createElement('canvas');
                const newHeight = 120;
                const newWidth = (img.width / img.height) * newHeight;
                canvas.width = newWidth;
                canvas.height = newHeight;
                canvas.getContext('2d')?.drawImage(img, 0, 0, newWidth, newHeight);
                setLogoUrl(canvas.toDataURL(file.type));
            } else {
                setLogoUrl(dataUrl);
            }
        };
        img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.[0]) processLogoFile(event.target.files[0]);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) processLogoFile(e.dataTransfer.files[0]);
  };

  const handleExportPDF = async () => {
    const container = editorRef.current;
    if (!container) return;

    const pdf = new jsPDF('p', 'pt', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const margin = 40;

    const pagesToExport = container.querySelectorAll('.worksheet-page');

    for (let i = 0; i < pagesToExport.length; i++) {
        if (i > 0) pdf.addPage();
        const page = pagesToExport[i] as HTMLElement;
        const canvas = await html2canvas(page, { scale: 2, useCORS: true });
        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', margin, margin, pdfWidth - margin * 2, pdfHeight - margin * 2);
    }

    pdf.save(`${activeTab}.pdf`);
  };

  const handleExportDOCX = async () => {
      const pages = activeTab === 'worksheet' ? worksheetPages : answerKeyPages;
      try {
          const htmlContent = getFullHtmlForExport(pages);
          const fileBuffer = await exportToDocx(htmlContent);
          saveAs(new Blob([fileBuffer]), `${activeTab}.docx`);
      } catch (error) {
          console.error('Failed to export DOCX:', error);
          toast({ title: 'Export Failed', description: 'Could not generate DOCX file.', variant: 'destructive' });
      }
  };

  const applyFormatting = (command: string) => document.execCommand(command, false);
  const applyTextColor = (color: string) => document.execCommand('foreColor', false, color);
  const applyFontSize = (size: string) => document.execCommand('fontSize', false, size);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.[0]) {
        const reader = new FileReader();
        reader.onload = (e) => {
            if(e.target?.result) document.execCommand('insertImage', false, e.target.result as string);
        };
        reader.readAsDataURL(event.target.files[0]);
    }
  };

  const editorToolbar = (
    <div className="flex items-center gap-1 rounded-t-md border bg-muted p-2">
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
            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><Baseline className="h-4 w-4" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent>
                {[...Array(7)].map((_, i) => <DropdownMenuItem key={i} onSelect={() => applyFontSize((i + 1).toString())}>{`Size ${i + 1}`}</DropdownMenuItem>)}
            </DropdownMenuContent>
        </DropdownMenu>
        <div className="relative h-8 w-8 flex items-center justify-center">
            <label htmlFor="color-picker" className="cursor-pointer"><Palette className="h-4 w-4" /></label>
            <input id="color-picker" type="color" className="absolute opacity-0 w-full h-full cursor-pointer" onChange={(e) => applyTextColor(e.target.value)} />
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => fileInputRef.current?.click()}><ImageIcon className="h-4 w-4" /></Button>
        <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
        <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={!worksheetPages[0]}><FileDown className="mr-2 h-4 w-4" /> Export PDF</Button>
            <Button variant="outline" size="sm" onClick={handleExportDOCX} disabled={!worksheetPages[0]}><FileDown className="mr-2 h-4 w-4" /> Export DOCX</Button>
        </div>
    </div>
  );

  const Editor = ({ pages, onContentChange }: { pages: string[], onContentChange: (html: string, pageIndex: number) => void }) => (
      <div className="worksheet-editor-container" ref={editorRef}>
          {pages.map((pageHtml, index) => (
              <Page 
                  key={index} 
                  pageNumber={index + 1} 
                  htmlContent={getFullHtmlForPage(pageHtml, index === 0)}
                  onContentChange={onContentChange}
              />
          ))}
      </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1"> 
        <Card>
            <CardHeader><CardTitle>Generator Settings</CardTitle></CardHeader>
            <CardContent>
                <form action={formAction} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="prompt">Prompt</Label>
                        <Textarea id="prompt" name="prompt" placeholder="e.g., A plain text grammar worksheet about past simple tense." className="min-h-[120px]" required maxLength={1000} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
                        <p className="text-sm text-muted-foreground text-right">{prompt.length} / 1000</p>
                        {state?.errors?.prompt && <p className="text-sm text-destructive">{state.errors.prompt}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="institution">Institution Name (Optional)</Label>
                        <Input id="institution" name="institution" value={institutionName} onChange={(e) => setInstitutionName(e.target.value)} placeholder="e.g., XYZ Language School" />
                    </div>
                    <div className="grid gap-2">
                        <Label>School Logo (Optional)</Label>
                        <div className={cn("flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted", { "border-primary": isDragging })} onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop} onClick={() => logoInputRef.current?.click()}>
                            {logoFileName ? (
                                <div className="flex flex-col items-center justify-center text-center">
                                    <p className="font-semibold text-sm">{logoFileName}</p>
                                    <Button variant="link" size="sm" className="text-destructive h-auto p-0 mt-1" onClick={(e) => { e.stopPropagation(); setLogoUrl(''); setLogoFileName(''); if(logoInputRef.current) logoInputRef.current.value = ''; }}>Remove</Button>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                                    <p className="mb-2 text-sm text-center text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                    <p className="text-xs text-muted-foreground">PNG, JPG, JPEG or WEBP</p>
                                </div>
                            )}
                            <Input id="logo" name="logo" type="file" className="hidden" ref={logoInputRef} onChange={handleLogoChange} accept={supportedLogoFormats.join(',')}/>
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
            {/* Add Save button or other controls if needed */}
          </div>
          <TabsContent value="worksheet">
            <Card>
              <CardContent className="p-0">
                {editorToolbar}
                <Editor pages={worksheetPages} onContentChange={handlePageContentChange} />
              </CardContent>
            </Card>
          </TabsContent>
          {state?.answerKey && (
            <TabsContent value="answer-key">
              <Card>
                <CardContent className="p-0">
                  {editorToolbar}
                  <Editor pages={answerKeyPages} onContentChange={handlePageContentChange} />
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}
