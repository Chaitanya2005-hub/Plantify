"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Bot, CheckCircle, FileUp, Loader2, Camera, Video } from "lucide-react";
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
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [recommendation, setRecommendation] = useState<Recommendation>(null);
    const [error, setError] = useState<string | null>(null);
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const getCameraPermission = async () => {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({video: true});
            setHasCameraPermission(true);
    
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
            }
          } catch (error) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
            toast({
              variant: 'destructive',
              title: 'Camera Access Denied',
              description: 'Please enable camera permissions in your browser settings to use this feature.',
            });
          }
        };
    
        getCameraPermission();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        }
      }, [toast]);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
                const dataUrl = canvas.toDataURL('image/png');
                setPreviewUrl(dataUrl);
                setAnalysisState('idle');
                setRecommendation(null);
                setError(null);
            }
        }
    };

    const handleAnalyze = async () => {
        if (!previewUrl) return;
        setAnalysisState('analyzing');
        setError(null);
        setRecommendation(null);
        
        const detectedDisease = "Northern Corn Leaf Blight";

        try {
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
                        <CardTitle>Live Camera Scan</CardTitle>
                        <CardDescription>Scan a crop leaf to check for diseases and get AI-powered treatment advice.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="relative w-full aspect-video rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                            <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted playsInline />
                            <canvas ref={canvasRef} className="hidden" />
                            {hasCameraPermission === false && (
                                <div className="absolute text-center text-muted-foreground p-4">
                                    <Camera className="mx-auto h-12 w-12 mb-2" />
                                    <p>Camera access denied.</p>
                                    <p className="text-xs">Please enable camera permissions in your browser settings.</p>
                                </div>
                            )}
                             {hasCameraPermission === null && (
                                <div className="absolute text-center text-muted-foreground p-4">
                                    <Loader2 className="mx-auto h-12 w-12 animate-spin mb-2" />
                                    <p>Accessing camera...</p>
                                </div>
                            )}
                        </div>
                        <Button onClick={handleCapture} disabled={hasCameraPermission !== true} className="w-full">
                            <Camera className="mr-2" /> Capture Image
                        </Button>
                    </CardContent>
                </Card>

                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle>Analysis & Recommendation</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-4">
                        {analysisState === 'idle' && !previewUrl && (
                            <>
                                <Video className="h-12 w-12 text-muted-foreground" />
                                <p className="text-muted-foreground">Capture an image to start analysis.</p>
                            </>
                        )}
                        {previewUrl && analysisState === 'idle' && (
                             <div className="w-full space-y-4">
                                 <Image src={previewUrl} alt="Captured leaf" width={400} height={225} className="rounded-lg object-cover mx-auto" />
                                 <Button onClick={handleAnalyze} disabled={analysisState === 'analyzing'} className="w-full">
                                     {analysisState === 'analyzing' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                     {analysisState === 'analyzing' ? 'Analyzing...' : 'Analyze Leaf'}
                                 </Button>
                             </div>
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

    