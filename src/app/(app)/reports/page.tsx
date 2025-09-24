"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Loader2 } from "lucide-react";
import { generateRiskAssessmentReport } from "@/ai/flows/generate-risk-assessment-report";
import { mockFieldData } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";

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

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            cropType: mockFieldData.cropType,
            fieldConditions: mockFieldData.fieldConditions,
            leafAnalysisResults: mockFieldData.leafAnalysisResults,
            historicalData: mockFieldData.historicalData,
            location: mockFieldData.location,
        },
    });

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

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Risk Assessment Reports</h1>
            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Generate Report</CardTitle>
                        <CardDescription>Fill in the details below to generate an AI-powered risk assessment.</CardDescription>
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
                                    <FormItem><FormLabel>Leaf Analysis Results</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormDescription>Detected diseases or pests.</FormDescription><FormMessage /></FormItem>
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
                    <CardHeader>
                        <CardTitle>Generated Report</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex items-center justify-center text-center p-6">
                        {isLoading ? (
                            <div className="space-y-2">
                                <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
                                <p className="text-muted-foreground">AI is generating your report...</p>
                            </div>
                        ) : report ? (
                            <div className="text-left w-full h-full overflow-y-auto bg-primary/5 p-4 rounded-lg border border-primary/20">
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
