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
import { Layers, Loader2 } from "lucide-react";
import { aiSoilAnalysis } from "@/ai/flows/ai-soil-analysis";
import { mockFieldData } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  cropType: z.string().min(2, { message: "Crop type is required." }),
  pH: z.string().min(1, { message: "pH value is required." }),
  nutrients: z.string().min(10, { message: "Please describe nutrient levels." }),
  moisture: z.string().min(1, { message: "Moisture level is required." }),
});

export default function SoilAnalysisPage() {
    const { toast } = useToast();
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            cropType: mockFieldData.cropType,
            pH: mockFieldData.soilPH,
            nutrients: mockFieldData.soilNutrients,
            moisture: mockFieldData.soilMoisture,
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        setAnalysis(null);
        try {
            const result = await aiSoilAnalysis(values);
            setAnalysis(result.summary);
        } catch (error) {
            console.error("Failed to generate soil analysis:", error);
            toast({
                variant: "destructive",
                title: "Analysis Failed",
                description: "Could not connect to the AI service.",
            });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Soil Analysis</h1>
            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Generate Soil Analysis</CardTitle>
                        <CardDescription>Fill in the details to get an AI-powered soil health summary.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField control={form.control} name="cropType" render={({ field }) => (
                                    <FormItem><FormLabel>Crop Type</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="pH" render={({ field }) => (
                                    <FormItem><FormLabel>Soil pH</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="moisture" render={({ field }) => (
                                    <FormItem><FormLabel>Soil Moisture</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="nutrients" render={({ field }) => (
                                    <FormItem><FormLabel>Nutrient Levels</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormDescription>e.g., Nitrogen, Phosphorus, Potassium.</FormDescription><FormMessage /></FormItem>
                                )} />
                                <Button type="submit" className="w-full" disabled={isLoading}>
                                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Analyze Soil
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle>AI Analysis Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex items-center justify-center text-center p-6">
                        {isLoading ? (
                            <div className="space-y-2">
                                <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
                                <p className="text-muted-foreground">AI is analyzing soil data...</p>
                            </div>
                        ) : analysis ? (
                            <div className="text-left w-full h-full overflow-y-auto bg-primary/5 p-4 rounded-lg border border-primary/20">
                                <p className="whitespace-pre-wrap text-sm">{analysis}</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Layers className="h-12 w-12 text-muted-foreground mx-auto" />
                                <p className="text-muted-foreground">Your soil analysis will appear here.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
