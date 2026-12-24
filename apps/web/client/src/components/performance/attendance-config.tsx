import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, MapPin, Wifi, Tablet, Save, Loader2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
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
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";

// Validation schema for the form
const formSchema = z.object({
  workdayStartTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Format d'heure invalide (HH:MM)"),
  workdayEndTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Format d'heure invalide (HH:MM)"),
  graceTimeMinutes: z.coerce.number().min(0).max(60),
  useGeolocation: z.boolean().default(true),
  useWifiDetection: z.boolean().default(true),
  useTabletLogin: z.boolean().default(true),
  requiredWifiSSIDs: z.string().min(0),
  officeLatitude: z.string().refine((val) => !isNaN(parseFloat(val)), "Latitude invalide"),
  officeLongitude: z.string().refine((val) => !isNaN(parseFloat(val)), "Longitude invalide"),
  officeLocationRadius: z.coerce.number().min(10).max(1000),
  autoLogoutMinutes: z.coerce.number().min(0).max(480),
});

type FormValues = z.infer<typeof formSchema>;

export function AttendanceConfig() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch current attendance configuration
  const {
    data: configData,
    isLoading: isLoadingConfig,
    error: configError,
  } = useQuery({
    queryKey: ["/api/attendance/config"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/attendance/config");
        if (!response.ok) {
          if (response.status === 404) {
            // Default values if no config exists
            return {
              workdayStartTime: "09:00",
              workdayEndTime: "17:00",
              graceTimeMinutes: 15,
              useGeolocation: true,
              useWifiDetection: true,
              useTabletLogin: true,
              requiredWifiSSIDs: "KHOUNA_OFFICE, KHOUNA_GUEST",
              officeLatitude: "45.5017",
              officeLongitude: "-73.5673",
              officeLocationRadius: 100,
              autoLogoutMinutes: 60,
            };
          }
          throw new Error("Failed to fetch attendance configuration");
        }
        return await response.json();
      } catch (error) {
        console.error("Error fetching attendance configuration:", error);
        throw error;
      }
    },
  });

  // Form definition with react-hook-form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      workdayStartTime: "09:00",
      workdayEndTime: "17:00",
      graceTimeMinutes: 15,
      useGeolocation: true,
      useWifiDetection: true,
      useTabletLogin: true,
      requiredWifiSSIDs: "KHOUNA_OFFICE, KHOUNA_GUEST",
      officeLatitude: "45.5017",
      officeLongitude: "-73.5673",
      officeLocationRadius: 100,
      autoLogoutMinutes: 60,
    },
  });

  // Update form when data is loaded
  if (configData && !isLoadingConfig && !form.formState.isDirty) {
    form.reset(configData);
  }

  // Mutation to update configuration
  const updateConfigMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const response = await fetch("/api/attendance/config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to update attendance configuration");
      }

      return await response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ["/api/attendance/config"] });
      
      // Show success toast
      toast({
        title: "Configuration mise à jour",
        description: "Les paramètres de présence ont été mis à jour avec succès.",
        variant: "success",
      });
    },
    onError: (error) => {
      console.error("Error updating attendance configuration:", error);
      
      // Show error toast
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la mise à jour des paramètres.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsSubmitting(false);
    },
  });

  // Handle form submission
  const onSubmit = (data: FormValues) => {
    setIsSubmitting(true);
    updateConfigMutation.mutate(data);
  };

  // Loading state
  if (isLoadingConfig) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <Skeleton className="h-8 w-72" />
          </CardTitle>
          <CardDescription>
            <Skeleton className="h-4 w-full" />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter>
          <Skeleton className="h-10 w-32" />
        </CardFooter>
      </Card>
    );
  }

  // Error state
  if (configError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Erreur de configuration</CardTitle>
          <CardDescription>
            Une erreur est survenue lors du chargement de la configuration.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/attendance/config"] })}
          >
            Réessayer
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuration du suivi de présence</CardTitle>
        <CardDescription>
          Gérez les paramètres qui déterminent comment la présence des collecteurs est suivie et enregistrée
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Horaires de travail */}
            <div>
              <h3 className="text-lg font-medium mb-2 flex items-center">
                <Clock className="mr-2 h-5 w-5" />
                Horaires de travail
              </h3>
              <Separator className="mb-4" />
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="workdayStartTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Heure de début</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormDescription>
                        Heure à laquelle les collecteurs doivent commencer leur journée
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="workdayEndTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Heure de fin</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormDescription>
                        Heure à laquelle les collecteurs terminent leur journée
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="graceTimeMinutes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Temps de grâce (minutes)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          max={60}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                      <FormDescription>
                        Temps après l'heure de début avant qu'un collecteur ne soit marqué en retard
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="autoLogoutMinutes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Déconnexion automatique (minutes)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          max={480}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                      <FormDescription>
                        Déconnecte automatiquement un collecteur après cette période d'inactivité (0 pour désactiver)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            {/* Paramètres de localisation */}
            <div>
              <h3 className="text-lg font-medium mb-2 flex items-center">
                <MapPin className="mr-2 h-5 w-5" />
                Paramètres de localisation
              </h3>
              <Separator className="mb-4" />
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="useGeolocation"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-0.5">
                        <FormLabel>Suivi par géolocalisation</FormLabel>
                        <FormDescription>
                          Utiliser la géolocalisation pour détecter la présence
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
                
                <FormField
                  control={form.control}
                  name="officeLocationRadius"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rayon (mètres)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={10}
                          max={1000}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                          disabled={!form.watch("useGeolocation")}
                        />
                      </FormControl>
                      <FormDescription>
                        Distance maximale du bureau pour être considéré présent
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="officeLatitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Latitude du bureau</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          {...field}
                          disabled={!form.watch("useGeolocation")}
                        />
                      </FormControl>
                      <FormDescription>
                        Coordonnée de latitude du bureau (ex: 45.5017)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="officeLongitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Longitude du bureau</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          {...field}
                          disabled={!form.watch("useGeolocation")}
                        />
                      </FormControl>
                      <FormDescription>
                        Coordonnée de longitude du bureau (ex: -73.5673)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            {/* Autres méthodes d'identification */}
            <div>
              <h3 className="text-lg font-medium mb-2 flex items-center">
                <Wifi className="mr-2 h-5 w-5" />
                Autres méthodes d'identification
              </h3>
              <Separator className="mb-4" />
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="useWifiDetection"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-0.5">
                        <FormLabel>Détection par WiFi</FormLabel>
                        <FormDescription>
                          Utiliser la connexion au réseau WiFi du bureau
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
                
                <FormField
                  control={form.control}
                  name="requiredWifiSSIDs"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SSIDs WiFi du bureau</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          disabled={!form.watch("useWifiDetection")}
                        />
                      </FormControl>
                      <FormDescription>
                        Noms des réseaux WiFi du bureau, séparés par des virgules
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="useTabletLogin"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-0.5">
                        <FormLabel>Connexion par tablette</FormLabel>
                        <FormDescription>
                          Permettre aux collecteurs de s'identifier sur une tablette dédiée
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
            </div>
            
            <Button
              type="submit"
              disabled={isSubmitting || !form.formState.isDirty}
              className="w-full sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Enregistrer les modifications
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}