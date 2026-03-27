import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
import { useToast } from '@/hooks/use-toast';
import { 
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { 
  Popover, PopoverContent, PopoverTrigger 
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MissionFormDialogProps {
  onSubmit: (values: MissionFormValues) => void;
  onCancel: () => void;
  defaultValues?: Partial<MissionFormValues>;
}

// Define form schema
const formSchema = z.object({
  name: z.string().min(3, {
    message: "Le nom doit contenir au moins 3 caractères"
  }),
  description: z.string().min(10, {
    message: "La description doit contenir au moins 10 caractères"
  }),
  category: z.string({
    required_error: "Sélectionnez une catégorie"
  }),
  difficulty: z.string({
    required_error: "Sélectionnez une difficulté"
  }),
  criteriaType: z.string({
    required_error: "Sélectionnez un type de critère"
  }),
  criteriaValue: z.string().transform(val => Number(val)),
  rewardType: z.string({
    required_error: "Sélectionnez un type de récompense"
  }),
  rewardValue: z.string().transform(val => Number(val)),
  rewardItemId: z.string().optional(),
  rewardBadgeId: z.string().optional(),
  startDate: z.date({
    required_error: "Sélectionnez une date de début"
  }),
  endDate: z.date({
    required_error: "Sélectionnez une date de fin"
  }).refine(date => date > new Date(), {
    message: "La date de fin doit être dans le futur"
  }),
  missionType: z.string({
    required_error: "Sélectionnez un type de mission"
  }),
});

type MissionFormValues = z.infer<typeof formSchema>;

export function MissionFormDialog({ onSubmit, onCancel, defaultValues }: MissionFormDialogProps) {
  const { t } = useTranslation();
  const { toast } = useToast();

  // Initialize form with default values
  const form = useForm<MissionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues || {
      name: '',
      description: '',
      category: 'daily',
      difficulty: 'medium',
      criteriaType: 'donation_count',
      criteriaValue: '1',
      rewardType: 'xp',
      rewardValue: '50',
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default to 7 days later
      missionType: 'individual',
    }
  });

  // Watch selected values to show/hide conditional fields
  const rewardType = form.watch('rewardType');
  const criteriaType = form.watch('criteriaType');
  
  // Mock data for item and badge select lists
  const mockItems = [
    { id: "1", name: "Boost temporaire" },
    { id: "2", name: "Coffre mystérieux" },
    { id: "3", name: "Skin premium" }
  ];
  
  const mockBadges = [
    { id: "1", name: "Badge Donateur" },
    { id: "2", name: "Badge Recruteur" },
    { id: "3", name: "Badge Mentor" }
  ];

  // Handle form submission
  const handleSubmitForm = (values: MissionFormValues) => {
    // Process values before submitting
    const processedValues = {
      ...values,
      criteria: {
        type: values.criteriaType,
        value: values.criteriaValue,
      },
      reward: {
        type: values.rewardType,
        value: values.rewardValue,
        itemId: values.rewardItemId ? Number(values.rewardItemId) : undefined,
        badgeId: values.rewardBadgeId ? Number(values.rewardBadgeId) : undefined,
      }
    };
    
    // Call onSubmit callback with processed values
    onSubmit(values);
  };
  
  // Helper functions for criteria descriptions
  const getCriteriaDescription = (type: string) => {
    switch (type) {
      case 'donation_count':
        return t('Nombre de dons à collecter');
      case 'donation_amount':
        return t('Montant total à collecter en $');
      case 'recruit_count':
        return t('Nombre de nouveaux collecteurs à recruter');
      case 'streak_days':
        return t('Nombre de jours consécutifs à maintenir');
      case 'donor_repeat':
        return t('Nombre de fois à collecter du même donateur');
      default:
        return t('Valeur cible');
    }
  };

  // Helper functions for reward descriptions
  const getRewardDescription = (type: string) => {
    switch (type) {
      case 'xp':
        return t('Points d\'expérience à accorder');
      case 'item':
        return t('Objet à donner en récompense');
      case 'badge':
        return t('Badge à débloquer');
      case 'mixed':
        return t('Points XP à accorder (les autres récompenses sont à sélectionner)');
      default:
        return t('Valeur de la récompense');
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmitForm)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('Nom de la mission')}</FormLabel>
              <FormControl>
                <Input placeholder={t('Ex: Collecteur du jour')} {...field} />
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
              <FormLabel>{t('Description')}</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder={t('Décrivez l\'objectif de cette mission')} 
                  {...field} 
                  className="resize-none h-20"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('Catégorie')}</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t('Sélectionnez une catégorie')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="daily">{t('Quotidienne')}</SelectItem>
                    <SelectItem value="weekly">{t('Hebdomadaire')}</SelectItem>
                    <SelectItem value="streak">{t('Streak')}</SelectItem>
                    <SelectItem value="network">{t('Réseau')}</SelectItem>
                    <SelectItem value="special">{t('Spéciale')}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="difficulty"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('Difficulté')}</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t('Sélectionnez une difficulté')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="easy">{t('Facile')}</SelectItem>
                    <SelectItem value="medium">{t('Moyenne')}</SelectItem>
                    <SelectItem value="hard">{t('Difficile')}</SelectItem>
                    <SelectItem value="epic">{t('Épique')}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="criteriaType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('Type de critère')}</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t('Sélectionnez un critère')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="donation_count">{t('Nombre de dons')}</SelectItem>
                    <SelectItem value="donation_amount">{t('Montant total')}</SelectItem>
                    <SelectItem value="recruit_count">{t('Recrutement')}</SelectItem>
                    <SelectItem value="streak_days">{t('Jours de streak')}</SelectItem>
                    <SelectItem value="donor_repeat">{t('Donateur répété')}</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  {getCriteriaDescription(criteriaType)}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="criteriaValue"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('Valeur cible')}</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="1" 
                    placeholder={t('Ex: 5')} 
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
            name="rewardType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('Type de récompense')}</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t('Sélectionnez une récompense')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="xp">{t('Points XP')}</SelectItem>
                    <SelectItem value="item">{t('Objet')}</SelectItem>
                    <SelectItem value="badge">{t('Badge')}</SelectItem>
                    <SelectItem value="mixed">{t('Mixte')}</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  {getRewardDescription(rewardType)}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="rewardValue"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {rewardType === 'xp' ? t('Points XP') : 
                   rewardType === 'mixed' ? t('Points XP de base') : 
                   t('Valeur')}
                </FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="1" 
                    placeholder={t('Ex: 50')} 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Conditional fields based on reward type */}
        {(rewardType === 'item' || rewardType === 'mixed') && (
          <FormField
            control={form.control}
            name="rewardItemId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('Objet à récompenser')}</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t('Sélectionnez un objet')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {mockItems.map(item => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {(rewardType === 'badge' || rewardType === 'mixed') && (
          <FormField
            control={form.control}
            name="rewardBadgeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('Badge à récompenser')}</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t('Sélectionnez un badge')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {mockBadges.map(badge => (
                      <SelectItem key={badge.id} value={badge.id}>
                        {badge.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t('Date de début')}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP", { locale: fr })
                        ) : (
                          <span>{t('Sélectionnez une date')}</span>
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

          <FormField
            control={form.control}
            name="endDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t('Date de fin')}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP", { locale: fr })
                        ) : (
                          <span>{t('Sélectionnez une date')}</span>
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
          name="missionType"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>{t('Type de mission')}</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-1"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="individual" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      {t('Individuelle')}
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="team" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      {t('Équipe')}
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormDescription>
                {field.value === 'individual' 
                  ? t('La mission doit être accomplie par un seul collecteur')
                  : t('La mission peut être accomplie collectivement par une équipe')}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button variant="outline" type="button" onClick={onCancel}>
            {t('Annuler')}
          </Button>
          <Button type="submit">
            {t('Créer la mission')}
          </Button>
        </div>
      </form>
    </Form>
  );
}

// Exporter comme défaut également pour la compatibilité avec les imports
export default MissionFormDialog;