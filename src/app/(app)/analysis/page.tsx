"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Bot, CheckCircle, FileUp, Loader2, Camera, Video } from "lucide-react";
import { provideCustomizedPesticideRecommendation } from "@/ai/flows/provide-customized-pesticide-recommendation";
import { analyzeHyperspectralImage } from "@/ai/flows/analyze-hyperspectral-image";
import { mockFieldData } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";

type AnalysisState = 'idle' | 'analyzing' | 'complete' | 'error';
type Recommendation = {
    diseaseDetected: string;
    cropType: string;
    pesticideRecommendation: string;
    reasoning: string;
} | null;
type HyperspectralAnalysis = {
    report: string;
} | null;

export default function AnalysisPage() {
    const { toast } = useToast();
    const [analysisState, setAnalysisState] = useState<AnalysisState>('idle');
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [recommendation, setRecommendation] = useState<Recommendation>(null);
    const [hyperspectralAnalysis, setHyperspectralAnalysis] = useState<HyperspectralAnalysis>(null);
    const [error, setError] = useState<string | null>(null);
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
    const [analysisType, setAnalysisType] = useState<'camera' | 'hyperspectral' | null>(null);
    const [file, setFile] = useState<File | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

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
    
    const resetState = () => {
        setAnalysisState('idle');
        setPreviewUrl(null);
        setRecommendation(null);
        setHyperspectralAnalysis(null);
        setError(null);
        setAnalysisType(null);
        setFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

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
                resetState();
                setPreviewUrl(dataUrl);
                setAnalysisType('camera');
            }
        }
    };
    
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            resetState();
            setFile(selectedFile);
            setAnalysisType('hyperspectral');
            
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreviewUrl(e.target?.result as string);
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleAnalyze = async () => {
        if (!analysisType) return;
        
        setAnalysisState('analyzing');
        setError(null);
        setRecommendation(null);
        setHyperspectralAnalysis(null);
        
        if (analysisType === 'camera' && previewUrl) {
            try {
                const result = await provideCustomizedPesticideRecommendation({
                    imageData: previewUrl,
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
            }
        } else if (analysisType === 'hyperspectral' && file) {
            try {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = async (event) => {
                    const dataUrl = event.target?.result as string;
                    const result = await analyzeHyperspectralImage({
                        imageData: dataUrl,
                        fileName: file.name
                    });
                    setHyperspectralAnalysis(result);
                    setAnalysisState('complete');
                }
            } catch (e) {
                console.error(e);
                setError("Failed to analyze hyperspectral image. Please try again.");
                setAnalysisState('error');
            }
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Leaf Analysis</h1>
            <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Live Camera Scan</CardTitle>
                            <CardDescription>Scan a crop leaf to check for diseases.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="relative w-full aspect-video rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                                <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted playsInline />
                                <canvas ref={canvasRef} className="hidden" />
                                {hasCameraPermission === false && (
                                    <div className="absolute text-center text-muted-foreground p-4">
                                        <Camera className="mx-auto h-12 w-12 mb-2" />
                                        <p>Camera access denied.</p>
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
                     <Card>
                        <CardHeader>
                            <CardTitle>Hyperspectral Image Upload</CardTitle>
                            <CardDescription>Upload a hyperspectral image file for detailed analysis.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="flex flex-col items-center justify-center w-full">
                                <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <FileUp className="w-8 h-8 mb-2 text-muted-foreground" />
                                        <p className="mb-2 text-sm text-muted-foreground">
                                            <span className="font-semibold">Click to upload</span> or drag and drop
                                        </p>
                                        <p className="text-xs text-muted-foreground">Hyperspectral image files</p>
                                    </div>
                                    <input id="file-upload" ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />
                                </label>
                            </div> 
                        </CardContent>
                    </Card>
                </div>

                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle>Analysis & Recommendation</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-4">
                        {analysisState === 'idle' && !previewUrl && !file && (
                            <>
                                <Video className="h-12 w-12 text-muted-foreground" />
                                <p className="text-muted-foreground">Capture or upload an image to start analysis.</p>
                            </>
                        )}
                        {(previewUrl || file) && analysisState === 'idle' && (
                             <div className="w-full space-y-4">
                                 {previewUrl && analysisType==='camera' && <Image src={previewUrl} alt="Captured leaf" width={400} height={225} className="rounded-lg object-cover mx-auto" />}
                                 {file && analysisType==='hyperspectral' && (
                                     <div className="p-4 rounded-lg bg-muted border text-left">
                                         <p className="font-semibold text-sm">File selected:</p>
                                         <p className="text-xs text-muted-foreground truncate">{file.name}</p>
                                     </div>
                                 )}
                                 <Button onClick={handleAnalyze} disabled={analysisState === 'analyzing'} className="w-full">
                                     {analysisState === 'analyzing' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                     {analysisState === 'analyzing' ? 'Analyzing...' : `Analyze ${analysisType === 'camera' ? 'Leaf' : 'Hyperspectral Image'}`}
                                 </Button>
                             </div>
                        )}
                        {analysisState === 'analyzing' && (
                            <>
                                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                                <p className="text-muted-foreground">Consulting AI...</p>
                            </>
                        )}
                        {analysisState === 'error' && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Analysis Failed</AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        {analysisState === 'complete' && (
                            <div className="w-full text-left space-y-6">
                                {recommendation && (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="font-semibold">Crop Type</h3>
                                            <p>{recommendation.cropType}</p>
                                        </div>
                                        <Separator />
                                        <div>
                                            <h3 className="font-semibold flex items-center gap-2 mb-2"><CheckCircle className="text-destructive"/> Disease Detected</h3>
                                            <p className="font-bold text-lg">{recommendation.diseaseDetected}</p>
                                        </div>
                                        <Separator />
                                        <div>
                                            <h3 className="font-semibold flex items-center gap-2 mb-2"><Bot className="text-primary"/> AI Recommended Cure</h3>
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
                                {hyperspectralAnalysis && (
                                     <div>
                                        <h3 className="font-semibold flex items-center gap-2 mb-2"><Bot className="text-primary"/> Hyperspectral Analysis Report</h3>
                                        <div className="space-y-4 text-sm p-4 bg-primary/5 rounded-lg border border-primary/20 whitespace-pre-wrap">
                                            {hyperspectralAnalysis.report}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
