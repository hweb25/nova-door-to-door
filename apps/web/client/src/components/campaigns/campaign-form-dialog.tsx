import { useState } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { CalendarIcon, MapPin, PlusCircle } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";

// Schéma de validation pour le formulaire de campagne
const campaignFormSchema = z.object({
  name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
  description: z.string().min(10, "La description doit contenir au moins 10 caractères"),
  startDate: z.date({
    required_error: "La date de début est requise",
  }),
  endDate: z.date({
    required_error: "La date de fin est requise",
  }).refine(date => date > new Date(), {
    message: "La date de fin doit être dans le futur",
  }),
  targetType: z.enum(["zone", "all", "specific_collectors"], {
    required_error: "Le type de cible est requis",
  }),
  targetZone: z.string().optional(),
  bonusPercentage: z.coerce.number().min(1, "Le pourcentage de bonus doit être d'au moins 1%").max(100, "Le pourcentage de bonus ne peut pas dépasser 100%"),
  bonusType: z.enum(["percentage", "fixed", "progressive"], {
    required_error: "Le type de bonus est requis",
  }),
  bonusAmount: z.coerce.number().optional(),
  isActive: z.boolean().default(true),
  hasGoal: z.boolean().default(false),
  goalAmount: z.coerce.number().optional(),
});

// Définir le type pour les valeurs du formulaire
type CampaignFormValues = z.infer<typeof campaignFormSchema>;

// Props du composant
interface CampaignFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Zones géographiques fictives pour la démo
const dummyZones = [
  { id: "1", name: "Nord-Est de Montréal" },
  { id: "2", name: "Centre-ville de Montréal" },
  { id: "3", name: "Sud-Ouest de Montréal" },
  { id: "4", name: "Laval" },
  { id: "5", name: "Longueuil" },
  { id: "6", name: "Québec - Centre" },
];

const CampaignFormDialog: React.FC<CampaignFormDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialiser le formulaire avec des valeurs par défaut
  const form = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
      name: "",
      description: "",
      startDate: new Date(),
      endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
      targetType: "all",
      bonusPercentage: 5,
      bonusType: "percentage",
      isActive: true,
      hasGoal: false,
    },
  });

  // Soumettre le formulaire
  const onSubmit = async (data: CampaignFormValues) => {
    setIsSubmitting(true);
    
    try {
      // Formater les données pour l'API
      const campaignData = {
        ...data,
        startDate: data.startDate.toISOString(),
        endDate: data.endDate.toISOString(),
        status: data.isActive ? "active" : "draft",
      };
      
      console.log("Nouvelle campagne:", campaignData);
      
      // Dans un environnement de production, vous enverriez les données à l'API
      // await apiRequest("POST", "/api/campaigns", campaignData);
      
      // Inverser les commentaires sur ces lignes lors de la mise en production
      // Simuler une requête réussie pour la démo
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Invalider le cache pour recharger les données
      // queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      
      toast({
        title: t("campaigns.campaign_created", "Campagne créée"),
        description: t("campaigns.campaign_created_desc", "La campagne a été créée avec succès."),
      });
      
      // Fermer le dialogue
      onOpenChange(false);
      
      // Recharger la page pour voir les changements (à remplacer par une mise à jour du composant)
      window.location.reload();
    } catch (error) {
      console.error("Erreur lors de la création de la campagne:", error);
      toast({
        title: t("campaigns.error", "Erreur"),
        description: t("campaigns.campaign_create_error", "Une erreur est survenue lors de la création de la campagne."),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Surveiller le changement de type de bonus
  const bonusType = form.watch("bonusType");
  
  // Surveiller si la campagne a un objectif
  const hasGoal = form.watch("hasGoal");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            <span className="flex items-center">
              <PlusCircle className="h-5 w-5 mr-2" />
              {t("campaigns.new_campaign", "Nouvelle campagne")}
            </span>
          </DialogTitle>
          <DialogDescription>
            {t("campaigns.new_campaign_desc", "Créez une nouvelle campagne pour motiver vos collecteurs.")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              {/* Informations de base */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">
                  {t("campaigns.basic_info", "Informations de base")}
                </h3>
                
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("campaigns.campaign_name", "Nom de la campagne")}</FormLabel>
                      <FormControl>
                        <Input placeholder="ex: Bonus du Nord Est" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("campaigns.campaign_desc", "Description")}</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="ex: Bonus pour les collectes dans les quartiers nord-est de Montréal" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Dates */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">
                  {t("campaigns.duration", "Durée")}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>{t("campaigns.start_date", "Date de début")}</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className="w-full pl-3 text-left font-normal"
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { 
                                    locale: i18n.language.startsWith("fr") ? fr : enUS 
                                  })
                                ) : (
                                  <span>{t("campaigns.select_date", "Sélectionner une date")}</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date("1900-01-01")}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>{t("campaigns.end_date", "Date de fin")}</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className="w-full pl-3 text-left font-normal"
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { 
                                    locale: i18n.language.startsWith("fr") ? fr : enUS 
                                  })
                                ) : (
                                  <span>{t("campaigns.select_date", "Sélectionner une date")}</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date()}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          {t("campaigns.active_immediately", "Activer immédiatement")}
                        </FormLabel>
                        <FormDescription>
                          {t("campaigns.active_immediately_desc", "La campagne sera active dès sa création")}
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Type de cible */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">
                  {t("campaigns.target_type", "Type de cible")}
                </h3>
                
                <FormField
                  control={form.control}
                  name="targetType"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-1"
                        >
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="all" />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {t("campaigns.all_collectors", "Tous les collecteurs")}
                            </FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="zone" />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {t("campaigns.specific_zone", "Zone géographique spécifique")}
                            </FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="specific_collectors" />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {t("campaigns.selected_collectors", "Collecteurs sélectionnés")}
                            </FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {form.watch("targetType") === "zone" && (
                  <FormField
                    control={form.control}
                    name="targetZone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <span className="flex items-center">
                            <MapPin className="h-4 w-4 mr-1" />
                            {t("campaigns.select_zone", "Sélectionner une zone")}
                          </span>
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t("campaigns.select_zone_placeholder", "Choisir une zone géographique")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {dummyZones.map(zone => (
                              <SelectItem key={zone.id} value={zone.id}>
                                {zone.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
              
              {/* Type de bonus */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">
                  {t("campaigns.bonus_info", "Informations sur le bonus")}
                </h3>
                
                <FormField
                  control={form.control}
                  name="bonusType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("campaigns.bonus_type", "Type de bonus")}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("campaigns.select_bonus_type", "Sélectionner un type de bonus")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="percentage">
                            {t("campaigns.percentage_bonus", "Pourcentage")}
                          </SelectItem>
                          <SelectItem value="fixed">
                            {t("campaigns.fixed_bonus", "Montant fixe")}
                          </SelectItem>
                          <SelectItem value="progressive">
                            {t("campaigns.progressive_bonus", "Progressif")}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        {bonusType === "percentage" && t("campaigns.percentage_bonus_desc", "Bonus calculé en pourcentage de la valeur de la collecte")}
                        {bonusType === "fixed" && t("campaigns.fixed_bonus_desc", "Montant fixe ajouté à chaque collecte")}
                        {bonusType === "progressive" && t("campaigns.progressive_bonus_desc", "Bonus qui augmente avec le nombre de collectes")}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {bonusType === "percentage" && (
                  <FormField
                    control={form.control}
                    name="bonusPercentage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("campaigns.bonus_percentage", "Pourcentage de bonus")}</FormLabel>
                        <FormControl>
                          <div className="flex items-center">
                            <Input 
                              type="number" 
                              min="1"
                              max="100"
                              {...field} 
                            />
                            <span className="ml-2">%</span>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                
                {bonusType === "fixed" && (
                  <FormField
                    control={form.control}
                    name="bonusAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("campaigns.bonus_amount", "Montant du bonus")}</FormLabel>
                        <FormControl>
                          <div className="flex items-center">
                            <span className="mr-2">$</span>
                            <Input 
                              type="number" 
                              min="0.01"
                              step="0.01"
                              placeholder="10.00"
                              {...field} 
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
              
              {/* Objectif de la campagne */}
              <div className="space-y-4">
                <Separator />
                
                <FormField
                  control={form.control}
                  name="hasGoal"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          {t("campaigns.has_goal", "Définir un objectif")}
                        </FormLabel>
                        <FormDescription>
                          {t("campaigns.has_goal_desc", "Fixer un objectif global pour cette campagne")}
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                {hasGoal && (
                  <FormField
                    control={form.control}
                    name="goalAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("campaigns.goal_amount", "Montant objectif")}</FormLabel>
                        <FormControl>
                          <div className="flex items-center">
                            <span className="mr-2">$</span>
                            <Input 
                              type="number" 
                              min="100"
                              step="100"
                              placeholder="10000"
                              {...field} 
                            />
                          </div>
                        </FormControl>
                        <FormDescription>
                          {t("campaigns.goal_amount_desc", "Montant total à collecter pendant la campagne")}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                {t("common.cancel", "Annuler")}
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t("common.saving", "Enregistrement...")}
                  </span>
                ) : (
                  t("common.create", "Créer")
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CampaignFormDialog;