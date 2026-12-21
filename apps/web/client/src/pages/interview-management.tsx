import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { 
  Calendar, 
  CalendarIcon, 
  Clock, 
  Star, 
  User, 
  Plus, 
  Video, 
  Phone, 
  MapPin 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Layout from '@/components/layout';

const interviewFormSchema = z.object({
  applicantName: z.string().min(2, "Veuillez saisir le nom du candidat"),
  applicantEmail: z.string().email("Email invalide").optional().or(z.literal("")),
  applicantPhone: z.string().optional(),
  interviewerId: z.coerce.number().min(1, "Veuillez sélectionner un recruteur"),
  scheduledAt: z.date({
    required_error: "Veuillez sélectionner une date et heure",
  }),
  duration: z.coerce.number().min(15, "La durée minimale est de 15 minutes"),
  meetingType: z.string().min(1, "Veuillez sélectionner un type de réunion"),
  meetingLink: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional()
});

type InterviewFormData = z.infer<typeof interviewFormSchema>;

export default function InterviewManagementPage() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();

  const form = useForm<InterviewFormData>({
    resolver: zodResolver(interviewFormSchema),
    defaultValues: {
      applicantName: '',
      applicantEmail: '',
      applicantPhone: '',
      interviewerId: 0,
      duration: 60,
      meetingType: '',
      meetingLink: '',
      location: '',
      notes: ''
    }
  });

  // Fetch interviews
  const { data: interviews, isLoading: interviewsLoading } = useQuery({
    queryKey: ['/api/interviews']
  });

  // Fetch applicants
  const { data: applicants, isLoading: applicantsLoading } = useQuery({
    queryKey: ['/api/applicants']
  });

  // Fetch recruiters (users who can conduct interviews)
  const { data: recruiters, isLoading: recruitersLoading } = useQuery({
    queryKey: ['/api/recruiters'],
    queryFn: async () => {
      console.log('Sending GET request to /api/recruiters:', null);
      const response = await apiRequest('GET', '/api/recruiters');
      const data = await response.json();
      console.log('Recruiters data received:', data);
      return data;
    }
  });

  // Schedule interview mutation
  const scheduleInterviewMutation = useMutation({
    mutationFn: async (data: InterviewFormData) => {
      // Create interview directly with candidate information
      const interviewData = {
        applicantName: data.applicantName,
        applicantEmail: data.applicantEmail || null,
        applicantPhone: data.applicantPhone || null,
        interviewerId: data.interviewerId,
        scheduledAt: data.scheduledAt,
        duration: data.duration,
        meetingType: data.meetingType,
        meetingLink: data.meetingLink || null,
        location: data.location || null,
        notes: data.notes || null
      };
      
      const response = await apiRequest('POST', '/api/interviews', interviewData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Entretien programmé",
        description: "L'entretien a été programmé avec succès"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/interviews'] });
      queryClient.invalidateQueries({ queryKey: ['/api/applicants'] });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Impossible de programmer l'entretien",
        variant: "destructive"
      });
    }
  });

  // Mutation to update interview status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ interviewId, status }: { interviewId: number, status: string }) => {
      const response = await apiRequest('PUT', `/api/interviews/${interviewId}/status`, { status });
      return response.json();
    },
    onSuccess: (data, { status }) => {
      const statusLabels = {
        'terminé': 'marqué comme terminé',
        'recommandé_embauche': 'recommandé pour embauche'
      };
      
      toast({
        title: "Statut mis à jour",
        description: `L'entretien a été ${statusLabels[status as keyof typeof statusLabels] || 'mis à jour'}`
      });
      queryClient.invalidateQueries({ queryKey: ['/api/interviews'] });
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: InterviewFormData) => {
    scheduleInterviewMutation.mutate(data);
  };

  const watchMeetingType = form.watch('meetingType');

  // Helper functions
  const getMeetingTypeIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="h-4 w-4" />;
      case 'phone':
        return <Phone className="h-4 w-4" />;
      case 'in_person':
        return <MapPin className="h-4 w-4" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'en_cours':
        return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      case 'terminé':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'recommandé_embauche':
        return 'bg-purple-100 text-purple-800 hover:bg-purple-200';
      case 'annulé':
        return 'bg-red-100 text-red-800 hover:bg-red-200';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'en_cours':
        return 'En cours';
      case 'terminé':
        return 'Terminé';
      case 'recommandé_embauche':
        return 'Recommandé';
      case 'annulé':
        return 'Annulé';
      default:
        return status;
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Gestion des entretiens
            </h1>
            <p className="text-muted-foreground">
              Planifiez et gérez les entretiens de recrutement
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Programmer un entretien
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Programmer un nouvel entretien</DialogTitle>
                <DialogDescription>
                  Planifiez un entretien avec un candidat
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  {/* Informations du candidat */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-sm text-gray-700 dark:text-[#6E6E6E]">Informations du candidat</h4>
                    <div className="grid grid-cols-1 gap-4">
                      <FormField
                        control={form.control}
                        name="applicantName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nom du candidat *</FormLabel>
                            <FormControl>
                              <Input placeholder="Nom complet du candidat" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="applicantEmail"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="email@exemple.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="applicantPhone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Téléphone</FormLabel>
                              <FormControl>
                                <Input placeholder="(514) 123-4567" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Informations de l'entretien */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-sm text-gray-700 dark:text-[#6E6E6E]">Détails de l'entretien</h4>
                    <FormField
                      control={form.control}
                      name="interviewerId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Recruteur assigné *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Sélectionner un recruteur" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {recruiters && recruiters.length > 0 ? (
                                recruiters.map((recruiter: any) => (
                                  <SelectItem key={recruiter.id} value={recruiter.id.toString()}>
                                    {recruiter.name || recruiter.full_name || `Recruteur ${recruiter.id}`}
                                  </SelectItem>
                                ))
                              ) : (
                                <SelectItem value="loading" disabled>
                                  {recruitersLoading ? "Chargement..." : "Aucun recruteur disponible"}
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="scheduledAt"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Date et heure</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP HH:mm")
                                ) : (
                                  <span>Sélectionner date et heure</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <CalendarComponent
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date < new Date() || date < new Date("1900-01-01")
                              }
                              initialFocus
                            />
                            <div className="p-3 border-t">
                              <Input
                                type="time"
                                onChange={(e) => {
                                  if (field.value && e.target.value) {
                                    const [hours, minutes] = e.target.value.split(':');
                                    const newDate = new Date(field.value);
                                    newDate.setHours(parseInt(hours), parseInt(minutes));
                                    field.onChange(newDate);
                                  }
                                }}
                              />
                            </div>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Durée (minutes)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="60" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="meetingType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type de réunion</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="video">Visioconférence</SelectItem>
                              <SelectItem value="phone">Téléphone</SelectItem>
                              <SelectItem value="in_person">En personne</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {watchMeetingType === 'video' && (
                    <FormField
                      control={form.control}
                      name="meetingLink"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lien de visioconférence</FormLabel>
                          <FormControl>
                            <Input placeholder="https://zoom.us/j/..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {watchMeetingType === 'in_person' && (
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lieu de rendez-vous</FormLabel>
                          <FormControl>
                            <Input placeholder="Adresse du bureau..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Notes additionnelles pour l'entretien..." 
                            className="min-h-[80px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <DialogFooter>
                    <Button 
                      type="submit" 
                      disabled={scheduleInterviewMutation.isPending}
                      className="w-full"
                    >
                      {scheduleInterviewMutation.isPending ? 'Programmation...' : 'Programmer l\'entretien'}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="scheduled" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="scheduled" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              En cours
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              Terminés
            </TabsTrigger>
            <TabsTrigger value="recommended" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Recommandés
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scheduled">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Entretiens en cours
                </CardTitle>
              </CardHeader>
              <CardContent>
                {interviewsLoading ? (
                  <div className="text-center py-8">Chargement des entretiens...</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Candidat</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>GSM</TableHead>
                        <TableHead>Recruteur</TableHead>
                        <TableHead>Date & Heure</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {interviews && Array.isArray(interviews) && interviews.filter((interview: any) => interview.statut === 'en_cours').map((interview: any) => (
                        <TableRow key={interview.id}>
                          <TableCell className="font-medium">{interview.candidat_nom || interview.applicantName}</TableCell>
                          <TableCell>{interview.candidat_email || interview.applicantEmail || '-'}</TableCell>
                          <TableCell>{interview.candidat_gsm || interview.applicantPhone || '-'}</TableCell>
                          <TableCell>{interview.recruteur_nom || interview.interviewerName}</TableCell>
                          <TableCell>
                            {format(new Date(interview.date_heure || interview.scheduledAt), "PPP HH:mm")}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getMeetingTypeIcon(interview.type_reunion)}
                              <span className="capitalize">
                                {interview.type_reunion === 'video' && 'Visioconférence'}
                                {interview.type_reunion === 'phone' && 'Téléphone'}
                                {interview.type_reunion === 'in_person' && 'En personne'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(interview.statut)}>
                              {getStatusLabel(interview.statut)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => updateStatusMutation.mutate({
                                  interviewId: interview.id,
                                  status: 'terminé'
                                })}
                                disabled={updateStatusMutation.isPending}
                              >
                                Marquer terminé
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="bg-green-50 hover:bg-green-100"
                                onClick={() => updateStatusMutation.mutate({
                                  interviewId: interview.id,
                                  status: 'recommandé_embauche'
                                })}
                                disabled={updateStatusMutation.isPending}
                              >
                                Recommander
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="completed">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Entretiens terminés
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Candidat</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>GSM</TableHead>
                      <TableHead>Recruteur</TableHead>
                      <TableHead>Date & Heure</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {interviews && Array.isArray(interviews) && interviews.filter((interview: any) => interview.statut === 'terminé').map((interview: any) => (
                      <TableRow key={interview.id}>
                        <TableCell className="font-medium">{interview.candidat_nom || interview.applicantName}</TableCell>
                        <TableCell>{interview.candidat_email || interview.applicantEmail || '-'}</TableCell>
                        <TableCell>{interview.candidat_gsm || interview.applicantPhone || '-'}</TableCell>
                        <TableCell>{interview.recruteur_nom || interview.interviewerName}</TableCell>
                        <TableCell>
                          {format(new Date(interview.date_heure || interview.scheduledAt), "PPP HH:mm")}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getMeetingTypeIcon(interview.type_reunion)}
                            <span className="capitalize">
                              {interview.type_reunion === 'video' && 'Visioconférence'}
                              {interview.type_reunion === 'phone' && 'Téléphone'}
                              {interview.type_reunion === 'in_person' && 'En personne'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(interview.statut)}>
                            {getStatusLabel(interview.statut)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommended">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Candidats recommandés
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Candidat</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>GSM</TableHead>
                      <TableHead>Recruteur</TableHead>
                      <TableHead>Date & Heure</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {interviews && Array.isArray(interviews) && interviews.filter((interview: any) => interview.statut === 'recommandé_embauche').map((interview: any) => (
                      <TableRow key={interview.id}>
                        <TableCell className="font-medium">{interview.candidat_nom || interview.applicantName}</TableCell>
                        <TableCell>{interview.candidat_email || interview.applicantEmail || '-'}</TableCell>
                        <TableCell>{interview.candidat_gsm || interview.applicantPhone || '-'}</TableCell>
                        <TableCell>{interview.recruteur_nom || interview.interviewerName}</TableCell>
                        <TableCell>
                          {format(new Date(interview.date_heure || interview.scheduledAt), "PPP HH:mm")}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getMeetingTypeIcon(interview.type_reunion)}
                            <span className="capitalize">
                              {interview.type_reunion === 'video' && 'Visioconférence'}
                              {interview.type_reunion === 'phone' && 'Téléphone'}
                              {interview.type_reunion === 'in_person' && 'En personne'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(interview.statut)}>
                            {getStatusLabel(interview.statut)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}