import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { summarizeDashboardInsights } from "@/ai/flows/summarize-dashboard-insights";
import { aiCropHealthIssues } from "@/ai/flows/ai-crop-health-issues";
import { mockFieldData } from "@/lib/data";
import { Thermometer, Droplets, Wind, Sun, AlertTriangle, Bot } from "lucide-react";
import placeholderImages from "@/lib/placeholder-images.json";
import { HealthTrendChart } from "@/components/health-trend-chart";

async function DashboardSummary() {
  const { summary } = await summarizeDashboardInsights({
    soilHealth: mockFieldData.soilHealth,
    temperature: mockFieldData.temperature,
    leafDiseases: mockFieldData.leafDiseases,
    plantHealth: mockFieldData.plantHealth,
  });

  return (
    <Card className="bg-primary/5 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="text-primary" />
          AI-Powered Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-foreground/80">{summary}</p>
      </CardContent>
    </Card>
  );
}

async function ActiveRisksSummary() {
  const { summary } = await aiCropHealthIssues({
    cropType: mockFieldData.cropType,
    fieldConditions: mockFieldData.fieldConditions,
    leafAnalysisResults: mockFieldData.leafAnalysisResults,
    historicalData: mockFieldData.historicalData,
    location: mockFieldData.location,
  });

  return (
    <div>
      <p className="text-sm text-muted-foreground">{summary}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const fieldMapImage = placeholderImages.placeholderImages.find(p => p.id === 'field-map');

  return (
    <div className="space-y-6">
       <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Temperature</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28°C</div>
            <p className="text-xs text-muted-foreground">in {mockFieldData.location}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Soil Moisture</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">60%</div>
            <p className="text-xs text-muted-foreground">Slightly below optimal</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wind Speed</CardTitle>
            <Wind className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5 km/h</div>
            <p className="text-xs text-muted-foreground">Gentle breeze</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sunlight</CardTitle>
            <Sun className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12h</div>
            <p className="text-xs text-muted-foreground">of daily sunlight</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <DashboardSummary />
          <Card>
            <CardHeader>
              <CardTitle>Field Map</CardTitle>
              <CardDescription>Visual overview of crop health. Areas in orange indicate potential stress.</CardDescription>
            </CardHeader>
            <CardContent>
              {fieldMapImage && (
                <div className="relative">
                  <Image
                    src={fieldMapImage.imageUrl}
                    alt={fieldMapImage.description}
                    width={1200}
                    height={800}
                    className="rounded-lg object-cover"
                    data-ai-hint={fieldMapImage.imageHint}
                  />
                  <div className="absolute top-1/2 left-1/4 h-16 w-16 animate-pulse rounded-full bg-accent/40 ring-4 ring-accent/60 md:h-24 md:w-24">
                    <span className="sr-only">Area of concern</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="bg-accent/10 border-accent/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><AlertTriangle className="text-accent" /> Active Risks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ActiveRisksSummary />
              <Button asChild className="w-full" variant="outline">
                <Link href="/analysis">Analyze Leaf Sample</Link>
              </Button>
              <Button asChild className="w-full">
                <Link href="/reports">Generate Full Report</Link>
              </Button>
            </CardContent>
          </Card>
          <HealthTrendChart />
        </div>
      </div>
    </div>
  );
}
