import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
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
  FormMessage 
} from "@/components/ui/form";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { CheckCircle, AlertCircle, DollarSign, Calendar, FileText } from "lucide-react";

// Payment method types
const paymentMethods = [
  { id: "cash", label: "Cash" },
  { id: "transfer", label: "Bank Transfer" },
  { id: "square", label: "Square" },
  { id: "check", label: "Check" },
  { id: "other", label: "Other" }
];

// Form schema
const formSchema = z.object({
  collectorId: z.string().min(1, "Collector is required"),
  amount: z.string().min(1, "Amount is required").refine(
    (val) => !isNaN(Number(val)) && Number(val) > 0,
    { message: "Amount must be a positive number" }
  ),
  paymentMethod: z.string().min(1, "Payment method is required"),
  paymentDate: z.string().min(1, "Payment date is required"),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const CollectorPaymentForm: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Fetch collectors
  const { data: collectors = [] } = useQuery({
    queryKey: ["/api/collectors"],
  });

  // Form setup
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      collectorId: "",
      amount: "",
      paymentMethod: "",
      paymentDate: new Date().toISOString().split('T')[0],
      reference: "",
      notes: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    setSuccess(false);
    
    try {
      // Format data for API
      const paymentData = {
        collectorId: parseInt(values.collectorId),
        amount: values.amount,
        paymentMethod: values.paymentMethod,
        paymentDate: values.paymentDate,
        reference: values.reference || "",
        notes: values.notes || "",
      };
      
      // Submit payment
      const response = await apiRequest('/api/collector-payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });
      
      if (response) {
        setSuccess(true);
        toast({
          title: t('accounting.paymentSuccess') || "Payment recorded successfully",
          description: t('accounting.paymentSuccessDescription') || "The payment has been recorded in the system",
          variant: "default",
        });
        
        // Reset form
        form.reset({
          collectorId: "",
          amount: "",
          paymentMethod: "",
          paymentDate: new Date().toISOString().split('T')[0],
          reference: "",
          notes: "",
        });
        
        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: ['/api/collectors'] });
        queryClient.invalidateQueries({ queryKey: ['/api/collector-payments'] });
      }
    } catch (error) {
      console.error("Error submitting payment:", error);
      toast({
        title: t('accounting.paymentError') || "Payment submission failed",
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>{t('accounting.recordPayment') || "Record Collector Payment"}</CardTitle>
        <CardDescription>
          {t('accounting.recordPaymentDescription') || 
            "Record payments received from collectors through various payment methods"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {success && (
          <Alert className="mb-6">
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>{t('accounting.success') || "Success"}</AlertTitle>
            <AlertDescription>
              {t('accounting.paymentRecorded') || "Payment has been successfully recorded"}
            </AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Collector Selection */}
              <FormField
                control={form.control}
                name="collectorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('accounting.collector') || "Collector"}</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('accounting.selectCollector') || "Select collector"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {collectors.map((collector: any) => (
                          <SelectItem key={collector.id} value={collector.id.toString()}>
                            {collector.user?.fullName || `Collector ${collector.id}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Payment Amount */}
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('accounting.amount') || "Amount ($)"}</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input 
                          placeholder="0.00" 
                          className="pl-10" 
                          {...field} 
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Payment Method */}
              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('accounting.paymentMethod') || "Payment Method"}</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('accounting.selectMethod') || "Select method"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {paymentMethods.map((method) => (
                          <SelectItem key={method.id} value={method.id}>
                            {t(`accounting.methods.${method.id}`) || method.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Payment Date */}
              <FormField
                control={form.control}
                name="paymentDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('accounting.paymentDate') || "Payment Date"}</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input 
                          type="date" 
                          className="pl-10" 
                          {...field} 
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Reference Number */}
              <FormField
                control={form.control}
                name="reference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('accounting.reference') || "Reference Number"}</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input 
                          placeholder={t('accounting.referenceNumber') || "Transaction ID, Check #, etc."} 
                          className="pl-10" 
                          {...field} 
                        />
                      </div>
                    </FormControl>
                    <FormDescription>
                      {t('accounting.referenceDescription') || "Check number, transaction ID, or other reference"}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>{t('accounting.notes') || "Notes"}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder={t('accounting.notesPlaceholder') || "Additional information about this payment"} 
                        className="min-h-[100px]" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full md:w-auto"
              disabled={isSubmitting}
            >
              {isSubmitting 
                ? (t('accounting.recording') || "Recording Payment...") 
                : (t('accounting.recordPayment') || "Record Payment")}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default CollectorPaymentForm;