"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Loader2, Download } from "lucide-react";
import { generateRiskAssessmentReport } from "@/ai/flows/generate-risk-assessment-report";
import { mockFieldData } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { useHistory } from "@/hooks/use-history";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const formSchema = z.object({
  cropType: z.string().min(2, { message: "Crop type is required." }),
  fieldConditions: z.string().min(10, { message: "Please describe field conditions." }),
  leafAnalysisResults: z.string().min(10, { message: "Please provide analysis results." }),
  historicalData: z.string().min(10, { message: "Please provide historical data." }),
  location: z.string().min(2, { message: "Location is required." }),
});

export default function ReportsPage() {
    const { toast } = useToast();
    const [report, setReport] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { history, isHistoryLoading } = useHistory();
    const reportRef = useRef<HTMLDivElement>(null);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            cropType: mockFieldData.cropType,
            fieldConditions: mockFieldData.fieldConditions,
            leafAnalysisResults: "Loading recent scan history...",
            historicalData: mockFieldData.historicalData,
            location: mockFieldData.location,
        },
    });

    useEffect(() => {
        if (!isHistoryLoading) {
            if (history.length > 0) {
                const recentScans = history
                    .slice(0, 3)
                    .map(item => `- ${item.date}: ${item.name} detected '${item.disease}' (Status: ${item.status}).`)
                    .join("\n");
                form.setValue("leafAnalysisResults", `Recent Scan History:\n${recentScans}`);
            } else {
                form.setValue("leafAnalysisResults", "No recent scan history found.");
            }
        }
    }, [history, isHistoryLoading, form]);


    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        setReport(null);
        try {
            const result = await generateRiskAssessmentReport(values);
            setReport(result.report);
        } catch (error) {
            console.error("Failed to generate report:", error);
            toast({
                variant: "destructive",
                title: "Report Generation Failed",
                description: "Could not connect to the AI service.",
            });
        } finally {
            setIsLoading(false);
        }
    }

    const handleDownloadPdf = () => {
        const input = reportRef.current;
        if (!input) return;

        html2canvas(input, { scale: 2 }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'px', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const ratio = canvasWidth / canvasHeight;
            const width = pdfWidth;
            const height = width / ratio;
            
            let position = 0;
            if (height > pdfHeight) {
                 // This is a simplified approach. For very long content, a multi-page solution would be needed.
                 pdf.addImage(imgData, 'PNG', 0, 0, width, height);
            } else {
                pdf.addImage(imgData, 'PNG', 0, 0, width, height);
            }
            
            pdf.save(`CropWise_Risk_Report_${new Date().toISOString()}.pdf`);
        });
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Risk Assessment Reports</h1>
            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Generate Report</CardTitle>
                        <CardDescription>Fill in the details below to generate an AI-powered risk assessment. Recent scans are automatically included.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField control={form.control} name="cropType" render={({ field }) => (
                                    <FormItem><FormLabel>Crop Type</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="location" render={({ field }) => (
                                    <FormItem><FormLabel>Location</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="fieldConditions" render={({ field }) => (
                                    <FormItem><FormLabel>Field Conditions</FormLabel><FormControl><Textarea {...field} rows={4} /></FormControl><FormDescription>Soil health, temperature, water levels.</FormDescription><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="leafAnalysisResults" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Leaf Analysis Results</FormLabel>
                                        <FormControl>
                                            <Textarea {...field} rows={5} disabled={isHistoryLoading} />
                                        </FormControl>
                                        <FormDescription>Recent scan data is automatically loaded here.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name="historicalData" render={({ field }) => (
                                    <FormItem><FormLabel>Historical Data</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormDescription>Past crop health and soil conditions.</FormDescription><FormMessage /></FormItem>
                                )} />
                                <Button type="submit" className="w-full" disabled={isLoading}>
                                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Generate Report
                                 </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
                <Card className="flex flex-col">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div className="space-y-1.5">
                            <CardTitle>Generated Report</CardTitle>
                             {report && <CardDescription>Review the AI-generated report below.</CardDescription>}
                        </div>
                        {report && (
                            <Button variant="outline" size="sm" onClick={handleDownloadPdf}>
                                <Download className="mr-2 h-4 w-4" />
                                Download PDF
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent className="flex-1 flex items-center justify-center text-center p-6">
                        {isLoading ? (
                            <div className="space-y-2">
                                <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
                                <p className="text-muted-foreground">AI is generating your report...</p>
                            </div>
                        ) : report ? (
                            <div ref={reportRef} className="text-left w-full h-full overflow-y-auto bg-primary/5 p-4 rounded-lg border border-primary/20">
                                <p className="whitespace-pre-wrap text-sm">{report}</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <FileText className="h-12 w-12 text-muted-foreground mx-auto" />
                                <p className="text-muted-foreground">Your report will appear here.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}