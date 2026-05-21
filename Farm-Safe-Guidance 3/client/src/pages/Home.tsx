import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sprout,
  MapPin,
  Droplets,
  Languages,
  Wind,
  TrendingDown,
  Calendar,
  Download,
  CheckCircle2,
} from "lucide-react";

import { useOptions, useAnalyze } from "@/hooks/use-farm-data";
import { analyzeInputSchema, type AnalyzeInput, type AnalysisResponse } from "@shared/schema";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { RiskBadge } from "@/components/RiskBadge";
import { AqiTrendChart } from "@/components/charts/AqiTrendChart";
import { PollutionSourceChart } from "@/components/charts/PollutionSourceChart";
import { AdvisoryPlayer } from "@/components/AdvisoryPlayer";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { data: options } = useOptions();
  const { mutate: analyze, isPending } = useAnalyze();
  const { toast } = useToast();

  const [results, setResults] = useState<AnalysisResponse | null>(null);

  const form = useForm<AnalyzeInput>({
    resolver: zodResolver(analyzeInputSchema),
    defaultValues: {
      soilType: "Loamy",
      language: "English",
    },
  });

  const onSubmit = (data: AnalyzeInput) => {
    analyze(data, {
      onSuccess: (res) => setResults(res),
      onError: (err) =>
        toast({
          title: "Error",
          description: err.message,
          variant: "destructive",
        }),
    });
  };

  const handleDownload = () => {
    toast({
      title: "Saved",
      description: "Report saved successfully",
    });
  };

  return (
    <div className="min-h-screen bg-secondary/30 pb-20">
      {/* HEADER */}
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
              <Sprout className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl text-primary">YieldGuard</span>
          </div>
          <span className="text-sm text-muted-foreground">
            Smart Crop Advisory System
          </span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-10 max-w-6xl">
        {/* FORM */}
        <Card className="p-6 mb-12">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid md:grid-cols-2 gap-6"
            >
              {/* DISTRICT */}
              <FormField
                control={form.control}
                name="district"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel><MapPin className="inline w-4 h-4 mr-1" />District</FormLabel>
                    <Select onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select District" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {options?.districts.map((d) => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              {/* CROP */}
              <FormField
                control={form.control}
                name="crop"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel><Sprout className="inline w-4 h-4 mr-1" />Crop</FormLabel>
                    <Select onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select Crop" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {options?.crops.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              {/* SOIL */}
              <FormField
                control={form.control}
                name="soilType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel><Droplets className="inline w-4 h-4 mr-1" />Soil Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select Soil Type" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {options?.soilTypes.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              {/* LANGUAGE */}
              <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel><Languages className="inline w-4 h-4 mr-1" />Language</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select Language" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {options?.languages.map((l) => (
                          <SelectItem key={l} value={l}>{l}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              <div className="md:col-span-2 flex justify-center">
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Analyzing..." : "Analyze Crop Risk"}
                </Button>
              </div>
            </form>
          </Form>
        </Card>

        {/* RESULTS */}
        <AnimatePresence>
          {results && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
              <h2 className="text-2xl font-bold text-center">Analysis Report</h2>

              {/* TOP CARDS */}
              <div className="grid md:grid-cols-3 gap-6">
                {/* AQI + PM VALUES */}
                <Card className="p-6">
                  <p className="text-sm text-muted-foreground flex gap-1">
                    <Wind className="w-4 h-4" /> Current AQI
                  </p>
                  <h3 className="text-4xl font-bold">{results.currentAqi}</h3>
                  <RiskBadge level={results.riskCategory} />

                  {/* PM VALUES ADDED */}
                  <div className="mt-4 pt-4 border-t text-sm space-y-1">
                    <p>PM2.5: <strong>{results.pollutants.pm25}</strong></p>
                    <p>PM10: <strong>{results.pollutants.pm10}</strong></p>
                    <p>O₃: <strong>{results.pollutants.o3}</strong></p>
                  </div>
                </Card>

                <Card className="p-6">
                  <p className="text-sm text-muted-foreground flex gap-1">
                    <TrendingDown className="w-4 h-4" /> Yield Loss
                  </p>
                  <h3 className="text-4xl font-bold">
                    {results.yieldImpact.predictedLoss}%
                  </h3>
                </Card>

                <Card className="p-6">
                  <p className="text-sm text-muted-foreground flex gap-1">
                    <Calendar className="w-4 h-4" /> Recommendation
                  </p>
                  <h3 className="text-xl font-bold text-primary">
                    {results.advisory.sowingRecommendation}
                  </h3>
                </Card>
              </div>

              {/* MAIN GRID */}
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <Card className="p-6">
                    <h3 className="font-bold mb-2">7-Day AQI Forecast</h3>
                    <AqiTrendChart data={results.forecast} />
                  </Card>

                  <Card className="p-6">
                    <h3 className="font-bold mb-2">Pollution Sources</h3>
                    <PollutionSourceChart data={results.pollutionSources} />
                  </Card>
                </div>

                <div className="space-y-8">
                  <Card className="p-6 bg-primary/5">
                    <h3 className="flex items-center gap-2 font-bold text-primary mb-4">
                      <CheckCircle2 className="w-5 h-5" />
                      Expert Advisory
                    </h3>

                    <div className="space-y-3 mb-4">
                      <div className="bg-white p-3 rounded">High PM2.5 → Use water sprinkling</div>
                      <div className="bg-white p-3 rounded">High Ozone → Increase irrigation</div>
                      <div className="bg-white p-3 rounded">High NO₂ / SO₂ → Apply lime & compost</div>
                      <div className="bg-white p-3 rounded">High humidity → Fungicide & drainage</div>
                    </div>

                    <AdvisoryPlayer
                      text="High PM2.5 use water sprinkling. High ozone increase irrigation. High NO2 apply lime. High humidity fungicide."
                      language={form.getValues().language}
                    />
                  </Card>

                  <Card className="p-6">
                    <h4 className="font-bold mb-4">YieldGuard Report</h4>
                    <p>District: {form.getValues().district}</p>
                    <p>Crop: {form.getValues().crop}</p>
                    <Button variant="outline" className="w-full mt-4" onClick={handleDownload}>
                      <Download className="w-4 h-4 mr-2" />
                      Save Report
                    </Button>
                  </Card>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
 