import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { checkupHistory } from "@/lib/data";

export default function HistoryPage() {
    const getBadgeVariant = (status: 'Healthy' | 'At Risk' | 'Diseased'): "default" | "secondary" | "destructive" | "outline" => {
        switch (status) {
            case 'Healthy': return 'default';
            case 'At Risk': return 'secondary';
            case 'Diseased': return 'destructive';
            default: return 'outline';
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Checkup History</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Analysis Log</CardTitle>
                    <CardDescription>A log of all past field and leaf analyses.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Checkup Name</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Crop Type</TableHead>
                                <TableHead>Disease Detected</TableHead>
                                <TableHead className="text-right">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {checkupHistory.map((checkup) => (
                                <TableRow key={checkup.id}>
                                    <TableCell className="font-medium">{checkup.name}</TableCell>
                                    <TableCell>{checkup.date}</TableCell>
                                    <TableCell>{checkup.cropType}</TableCell>
                                    <TableCell>{checkup.disease === 'None' ? '—' : checkup.disease}</TableCell>
                                    <TableCell className="text-right">
                                        <Badge 
                                            className={
                                                checkup.status === 'Healthy' 
                                                ? 'bg-primary/80 text-primary-foreground' 
                                                : ''
                                            } 
                                            variant={getBadgeVariant(checkup.status)}
                                        >
                                            {checkup.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
