import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { CheckCircle2, UserCheck } from "lucide-react";

// Define a form schema for assigning addresses
const formSchema = z.object({
  collectorId: z.string().min(1, "Please select a collector"),
});

type FormValues = z.infer<typeof formSchema>;

interface AssignAddressDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  addressIds: number[];
}

const AssignAddressDialog: React.FC<AssignAddressDialogProps> = ({
  open,
  onOpenChange,
  addressIds,
}) => {
  const [success, setSuccess] = useState(false);
  const queryClient = useQueryClient();

  // Load collectors for dropdown
  const { data: collectors = [], isLoading: isLoadingCollectors } = useQuery({
    queryKey: ["/api/collectors"],
    enabled: open,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      collectorId: "",
    },
  });

  // Reset form when dialog opens/closes or on success
  React.useEffect(() => {
    if (open && !success) {
      form.reset({
        collectorId: "",
      });
    }
    if (!open) {
      setSuccess(false);
    }
  }, [open, success, form]);

  // Assign addresses mutation
  const assignMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const response = await fetch('/api/donor-addresses/bulk-assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          addressIds,
          collectorId: parseInt(values.collectorId),
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to assign addresses');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      setSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['/api/donor-addresses'] });
    },
    onError: (error) => {
      console.error('Error assigning addresses:', error);
    },
  });

  // Form submission handler
  function onSubmit(values: FormValues) {
    assignMutation.mutate(values);
  }

  // Close handler
  const handleClose = () => {
    if (!assignMutation.isPending) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Assign Addresses to Collector</DialogTitle>
          <DialogDescription>
            Assign {addressIds.length} selected {addressIds.length === 1 ? "address" : "addresses"} to a collector.
          </DialogDescription>
        </DialogHeader>

        {isLoadingCollectors ? (
          <div className="py-6 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : success ? (
          <Alert variant="default" className="border-green-200 bg-green-50">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <AlertTitle>Addresses assigned</AlertTitle>
            <AlertDescription>
              Successfully assigned {addressIds.length} {addressIds.length === 1 ? "address" : "addresses"} to the selected collector.
            </AlertDescription>
          </Alert>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
              <FormField
                control={form.control}
                name="collectorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assign to Collector</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a collector" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Array.isArray(collectors) && collectors.map((collector: any) => (
                          <SelectItem
                            key={collector.id}
                            value={collector.id.toString()}
                          >
                            {collector.user?.fullName || `Collector #${collector.id}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleClose}
                  disabled={assignMutation.isPending}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={assignMutation.isPending}
                >
                  {assignMutation.isPending ? (
                    <>
                      <LoadingSpinner className="mr-2 h-4 w-4" /> Assigning...
                    </>
                  ) : (
                    <>
                      <UserCheck className="mr-2 h-4 w-4" /> Assign Addresses
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}

        {success && (
          <DialogFooter>
            <Button onClick={handleClose}>
              Close
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AssignAddressDialog;