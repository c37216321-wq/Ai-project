import React from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useCreateCampaign, 
  useRunCampaign 
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Rocket, Loader2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  industry: z.string().min(2, "Industry is required"),
  location: z.string().min(2, "Location is required"),
  companySize: z.string().min(1, "Company size is required"),
  revenueRange: z.string().min(1, "Revenue range is required"),
  fundingStage: z.string().min(1, "Funding stage is required"),
  targetPersona: z.string().min(3, "Target persona is required"),
  businessGoal: z.string().min(10, "Business goal is required (min 10 characters)"),
});

type FormValues = z.infer<typeof formSchema>;

export default function CampaignNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const createCampaign = useCreateCampaign();
  const runCampaign = useRunCampaign();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      industry: "",
      location: "",
      companySize: "",
      revenueRange: "",
      fundingStage: "",
      targetPersona: "",
      businessGoal: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      const campaign = await createCampaign.mutateAsync({ data: values });
      
      toast({
        title: "Campaign Created",
        description: "Your campaign has been created successfully. Launching agents...",
      });

      // Trigger the run automatically
      await runCampaign.mutateAsync({ id: campaign.id });
      
      setLocation(`/campaigns/${campaign.id}`);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to create campaign",
        description: "An error occurred while saving your campaign.",
      });
    }
  };

  const isSubmitting = createCampaign.isPending || runCampaign.isPending;

  return (
    <div className="p-8 max-w-4xl mx-auto flex flex-col gap-6 w-full">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Discovery Mission</h1>
        <p className="text-muted-foreground mt-1">Define your Ideal Customer Profile parameters.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Campaign Details</CardTitle>
          <CardDescription>Precision matters. The more specific you are, the better the AI will perform.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mission Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Q3 Fintech Leaders NA" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="industry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Industry</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. SaaS, Healthcare, Logistics" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Geographic Location</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. North America, DACH, UK" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="companySize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Size</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select size range" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1-10">1-10 employees</SelectItem>
                          <SelectItem value="11-50">11-50 employees</SelectItem>
                          <SelectItem value="51-200">51-200 employees</SelectItem>
                          <SelectItem value="201-500">201-500 employees</SelectItem>
                          <SelectItem value="501-1000">501-1000 employees</SelectItem>
                          <SelectItem value="1000+">1000+ employees</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="revenueRange"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Revenue Range</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select revenue" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Pre-revenue">Pre-revenue</SelectItem>
                          <SelectItem value="<$1M">&lt;$1M ARR</SelectItem>
                          <SelectItem value="$1M-$5M">$1M-$5M ARR</SelectItem>
                          <SelectItem value="$5M-$20M">$5M-$20M ARR</SelectItem>
                          <SelectItem value="$20M-$50M">$20M-$50M ARR</SelectItem>
                          <SelectItem value="$50M+">$50M+ ARR</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="fundingStage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Funding Stage</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select funding stage" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Bootstrapped">Bootstrapped</SelectItem>
                          <SelectItem value="Seed">Seed</SelectItem>
                          <SelectItem value="Series A">Series A</SelectItem>
                          <SelectItem value="Series B">Series B</SelectItem>
                          <SelectItem value="Series C+">Series C+</SelectItem>
                          <SelectItem value="Public">Public</SelectItem>
                          <SelectItem value="Any">Any Stage</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="targetPersona"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Persona (Decision Maker)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. VP of Engineering, CMO, Head of Data" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="businessGoal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Goal</FormLabel>
                    <FormDescription>What specific problem does your product solve for them?</FormDescription>
                    <FormControl>
                      <Textarea 
                        placeholder="We help engineering teams reduce cloud costs by identifying idle resources..." 
                        className="h-24"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-4 border-t border-border">
                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Deploying Agents...
                    </>
                  ) : (
                    <>
                      <Rocket className="mr-2 h-5 w-5" />
                      Launch Campaign
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
