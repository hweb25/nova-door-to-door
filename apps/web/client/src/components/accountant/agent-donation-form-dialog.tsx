import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AgentDonationFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  reconciliationId: number;
}

const agentDonationFormSchema = z.object({
  agentId: z.string({
    required_error: "L'agent est requis",
  }),
  expectedCashAmount: z.string()
    .refine(val => !isNaN(parseFloat(val)), "Le montant doit être un nombre valide")
    .refine(val => parseFloat(val) >= 0, "Le montant ne peut pas être négatif"),
  receivedCashAmount: z.string()
    .refine(val => !isNaN(parseFloat(val)), "Le montant doit être un nombre valide")
    .refine(val => parseFloat(val) >= 0, "Le montant ne peut pas être négatif"),
  expectedCardAmount: z.string()
    .refine(val => !isNaN(parseFloat(val)), "Le montant doit être un nombre valide")
    .refine(val => parseFloat(val) >= 0, "Le montant ne peut pas être négatif"),
  expectedCheckAmount: z.string()
    .refine(val => !isNaN(parseFloat(val)), "Le montant doit être un nombre valide")
    .refine(val => parseFloat(val) >= 0, "Le montant ne peut pas être négatif"),
  receivedCheckAmount: z.string()
    .refine(val => !isNaN(parseFloat(val)), "Le montant doit être un nombre valide")
    .refine(val => parseFloat(val) >= 0, "Le montant ne peut pas être négatif"),
  expectedTransferAmount: z.string()
    .refine(val => !isNaN(parseFloat(val)), "Le montant doit être un nombre valide")
    .refine(val => parseFloat(val) >= 0, "Le montant ne peut pas être négatif"),
  notes: z.string().optional(),
  status: z.string({
    required_error: "Le statut est requis",
  }),
});

type AgentDonationFormValues = z.infer<typeof agentDonationFormSchema>;

export default function AgentDonationFormDialog({ 
  open, 
  onClose, 
  onSubmit, 
  reconciliationId 
}: AgentDonationFormDialogProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch all agents for the dropdown
  const { data: agents, isLoading: isLoadingAgents } = useQuery({
    queryKey: ["/api/accounting/agents"],
  });

  const form = useForm<AgentDonationFormValues>({
    resolver: zodResolver(agentDonationFormSchema),
    defaultValues: {
      agentId: "",
      expectedCashAmount: "0",
      receivedCashAmount: "0",
      expectedCardAmount: "0",
      expectedCheckAmount: "0",
      receivedCheckAmount: "0",
      expectedTransferAmount: "0",
      notes: "",
      status: "pending",
    },
  });

  const agentDonationMutation = useMutation({
    mutationFn: async (data: AgentDonationFormValues) => {
      return apiRequest(
        "POST", 
        `/api/accounting/reconciliations/${reconciliationId}/agent-donations`, 
        data
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/accounting/reconciliations/${reconciliationId}`] });
      form.reset();
      onSubmit();
    },
    onError: (error) => {
      console.error("Error creating agent donation:", error);
      toast({
        title: t("error.title"),
        description: t("accountant.agent_donation.error_creating"),
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsSubmitting(false);
    },
  });

  const handleSubmit = (data: AgentDonationFormValues) => {
    setIsSubmitting(true);
    agentDonationMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>{t("accountant.agent_donation.new")}</DialogTitle>
          <DialogDescription>
            {t("accountant.agent_donation.form_description")}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="agentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("accountant.agent_donation.agent")}</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                    disabled={isLoadingAgents}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("accountant.agent_donation.select_agent")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {agents?.map((agent) => (
                        <SelectItem key={agent.id} value={agent.id.toString()}>
                          {agent.user?.name || `Agent #${agent.id}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    {t("accountant.agent_donation.agent_description")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="expectedCashAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("accountant.agent_donation.expected_cash")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="0.00"
                        type="number"
                        step="0.01"
                        min="0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="receivedCashAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("accountant.agent_donation.received_cash")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="0.00"
                        type="number"
                        step="0.01"
                        min="0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="expectedCardAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("accountant.agent_donation.expected_card")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="0.00"
                        type="number"
                        step="0.01"
                        min="0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-end">
                <p className="text-muted-foreground text-sm">
                  {t("accountant.agent_donation.card_description")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="expectedCheckAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("accountant.agent_donation.expected_check")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="0.00"
                        type="number"
                        step="0.01"
                        min="0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="receivedCheckAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("accountant.agent_donation.received_check")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="0.00"
                        type="number"
                        step="0.01"
                        min="0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="expectedTransferAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("accountant.agent_donation.expected_transfer")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="0.00"
                        type="number"
                        step="0.01"
                        min="0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-end">
                <p className="text-muted-foreground text-sm">
                  {t("accountant.agent_donation.transfer_description")}
                </p>
              </div>
            </div>

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("accountant.agent_donation.status")}</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("accountant.agent_donation.select_status")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="pending">{t("accountant.status.pending")}</SelectItem>
                      <SelectItem value="reconciled">{t("accountant.status.reconciled")}</SelectItem>
                      <SelectItem value="disputed">{t("accountant.status.disputed")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    {t("accountant.agent_donation.status_description")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("accountant.agent_donation.notes")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("accountant.agent_donation.notes_placeholder")}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    {t("accountant.agent_donation.notes_description")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                {t("action.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <div className="flex items-center">
                    <div className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full"></div>
                    {t("action.submitting")}
                  </div>
                ) : (
                  t("action.create")
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}