"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, Bot, CheckCircle, FileUp, Loader2 } from "lucide-react";
import placeholderImages from "@/lib/placeholder-images.json";
import { provideCustomizedPesticideRecommendation } from "@/ai/flows/provide-customized-pesticide-recommendation";
import { mockFieldData } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";

type AnalysisState = 'idle' | 'analyzing' | 'complete' | 'error';
type Recommendation = {
    pesticideRecommendation: string;
    reasoning: string;
} | null;

export default function AnalysisPage() {
    const { toast } = useToast();
    const [analysisState, setAnalysisState] = useState<AnalysisState>('idle');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [recommendation, setRecommendation] = useState<Recommendation>(null);
    const [error, setError] = useState<string | null>(null);

    const diseasedLeafImage = placeholderImages.placeholderImages.find(p => p.id === 'leaf-diseased');

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setAnalysisState('idle');
            setRecommendation(null);
            setError(null);
        }
    };

    const handleAnalyze = async () => {
        setAnalysisState('analyzing');
        setError(null);
        setRecommendation(null);
        
        const detectedDisease = "Northern Corn Leaf Blight";

        try {
            // Simulate analysis
            await new Promise(resolve => setTimeout(resolve, 2000));
            const result = await provideCustomizedPesticideRecommendation({
                diseaseDetected: detectedDisease,
                plantType: mockFieldData.cropType,
                soilType: "Loam",
                location: mockFieldData.location,
            });
            setRecommendation(result);
            setAnalysisState('complete');
        } catch (e) {
            console.error(e);
            setError("Failed to get recommendation from AI. Please try again.");
            setAnalysisState('error');
            toast({
                variant: "destructive",
                title: "Analysis Failed",
                description: "Could not connect to the AI service.",
            });
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Leaf Analysis</h1>
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Upload Leaf Image</CardTitle>
                        <CardDescription>Scan a crop leaf to check for diseases and get AI-powered treatment advice.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid w-full items-center gap-1.5">
                            <Label htmlFor="picture">Leaf Image</Label>
                            <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} />
                        </div>
                        <div className="relative w-full aspect-video rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                        {previewUrl ? (
                            <Image src={previewUrl} alt="Leaf preview" fill style={{ objectFit: 'cover' }} />
                        ) : diseasedLeafImage && (
                            <>
                                <Image src={diseasedLeafImage.imageUrl} alt="Placeholder leaf" fill style={{ objectFit: 'cover' }} className="opacity-20" data-ai-hint={diseasedLeafImage.imageHint}/>
                                <p className="absolute text-muted-foreground">Image preview will appear here</p>
                            </>
                        )}
                        </div>
                        <Button onClick={handleAnalyze} disabled={!selectedFile || analysisState === 'analyzing'} className="w-full">
                            {analysisState === 'analyzing' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {analysisState === 'analyzing' ? 'Analyzing...' : 'Analyze Leaf'}
                        </Button>
                    </CardContent>
                </Card>

                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle>Analysis & Recommendation</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-4">
                        {analysisState === 'idle' && (
                            <>
                                <FileUp className="h-12 w-12 text-muted-foreground" />
                                <p className="text-muted-foreground">Upload an image and start analysis to see results.</p>
                            </>
                        )}
                        {analysisState === 'analyzing' && (
                            <>
                                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                                <p className="text-muted-foreground">Scanning image and consulting AI...</p>
                            </>
                        )}
                        {analysisState === 'error' && (
                            <>
                                <AlertCircle className="h-12 w-12 text-destructive" />
                                <p className="font-medium text-destructive">An Error Occurred</p>
                                <p className="text-muted-foreground">{error}</p>
                            </>
                        )}
                        {analysisState === 'complete' && recommendation && (
                            <div className="w-full text-left space-y-6">
                                <div>
                                    <h3 className="font-semibold flex items-center gap-2 mb-2"><CheckCircle className="text-destructive"/> Disease Detected</h3>
                                    <p className="font-bold text-lg">Northern Corn Leaf Blight</p>
                                </div>
                                <Separator />
                                <div>
                                    <h3 className="font-semibold flex items-center gap-2 mb-2"><Bot className="text-primary"/> AI Recommendation</h3>
                                    <div className="space-y-4 text-sm p-4 bg-primary/5 rounded-lg border border-primary/20">
                                        <div>
                                            <h4 className="font-medium">Recommended Treatment:</h4>
                                            <p>{recommendation.pesticideRecommendation}</p>
                                        </div>
                                        <div>
                                            <h4 className="font-medium">Reasoning:</h4>
                                            <p>{recommendation.reasoning}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
