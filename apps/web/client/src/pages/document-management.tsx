import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FileText, Download, Upload, Plus, Mail, Edit, Trash2, QrCode } from 'lucide-react';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import Layout from '@/components/layout';

const templateFormSchema = z.object({
  name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
  type: z.string().min(1, "Veuillez sélectionner un type"),
  category: z.string().min(1, "Veuillez sélectionner une catégorie"),
  content: z.string().min(10, "Le contenu doit contenir au moins 10 caractères"),
  variables: z.string().optional()
});

type TemplateFormData = z.infer<typeof templateFormSchema>;

export default function DocumentManagementPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<TemplateFormData>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: {
      name: '',
      type: '',
      category: '',
      content: '',
      variables: ''
    }
  });

  // Fetch document templates
  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ['/api/document-templates'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/document-templates');
      return response.json();
    }
  });

  // Fetch generated documents
  const { data: documents, isLoading: documentsLoading } = useQuery({
    queryKey: ['/api/generated-documents'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/generated-documents');
      return response.json();
    }
  });

  // Create template mutation
  const createTemplateMutation = useMutation({
    mutationFn: async (data: TemplateFormData) => {
      const response = await apiRequest('POST', '/api/document-templates', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Modèle créé",
        description: "Le modèle de document a été créé avec succès"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/document-templates'] });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Impossible de créer le modèle",
        variant: "destructive"
      });
    }
  });

  // Generate document mutation
  const generateDocumentMutation = useMutation({
    mutationFn: async ({ templateId, data }: { templateId: number, data: any }) => {
      const response = await apiRequest('POST', `/api/document-templates/${templateId}/generate`, data);
      return response.blob();
    },
    onSuccess: (blob, variables) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `document-${new Date().getTime()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Document généré",
        description: "Le document PDF a été généré et téléchargé"
      });
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Impossible de générer le document",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: TemplateFormData) => {
    createTemplateMutation.mutate(data);
  };

  const handleGenerateDocument = (templateId: number) => {
    // For demo purposes, using sample data
    const sampleData = {
      collectorName: "Jean Dupont",
      organizationName: "Association Khouna",
      date: new Date().toLocaleDateString('fr-CA'),
      badgeId: `BADGE-${Date.now()}`
    };
    
    generateDocumentMutation.mutate({ templateId, data: sampleData });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'pdf': return 'bg-red-100 text-red-800';
      case 'email': return 'bg-blue-100 text-blue-800';
      case 'certificate': return 'bg-green-100 text-green-800';
      case 'report': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-[#262626]">
                Gestion des documents
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Gérez les modèles de documents et générez des PDF
              </p>
            </div>
          </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nouveau modèle
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Créer un nouveau modèle</DialogTitle>
              <DialogDescription>
                Créez un modèle de document réutilisable
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nom du modèle</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Certificat de formation" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Type de document" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="pdf">Document PDF</SelectItem>
                            <SelectItem value="email">Modèle d'email</SelectItem>
                            <SelectItem value="certificate">Certificat</SelectItem>
                            <SelectItem value="report">Rapport</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Catégorie</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Catégorie" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="badges">Badges</SelectItem>
                            <SelectItem value="training">Formation</SelectItem>
                            <SelectItem value="recruitment">Recrutement</SelectItem>
                            <SelectItem value="reports">Rapports</SelectItem>
                            <SelectItem value="certificates">Certificats</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contenu du modèle</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Contenu du document avec variables {{collectorName}}, {{date}}, etc." 
                          className="min-h-[150px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="variables"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Variables disponibles</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="collectorName, date, organizationName, badgeId" 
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
                    disabled={createTemplateMutation.isPending}
                    className="w-full"
                  >
                    {createTemplateMutation.isPending ? 'Création...' : 'Créer le modèle'}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Modèles
          </TabsTrigger>
          <TabsTrigger value="documents" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Documents générés
          </TabsTrigger>
          <TabsTrigger value="qr-generator" className="flex items-center gap-2">
            <QrCode className="h-4 w-4" />
            Générateur QR
          </TabsTrigger>
        </TabsList>

        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Modèles de documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              {templatesLoading ? (
                <div className="text-center py-8">Chargement des modèles...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Variables</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {templates?.map((template: any) => (
                      <TableRow key={template.id}>
                        <TableCell className="font-medium">{template.name}</TableCell>
                        <TableCell>
                          <Badge className={getTypeColor(template.type)}>
                            {template.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{template.category}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {template.variables || 'Aucune'}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleGenerateDocument(template.id)}
                              disabled={generateDocumentMutation.isPending}
                            >
                              <Download className="h-4 w-4 mr-1" />
                              Générer
                            </Button>
                            <Button size="sm" variant="outline">
                              <Edit className="h-4 w-4" />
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

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Documents générés récemment
              </CardTitle>
            </CardHeader>
            <CardContent>
              {documentsLoading ? (
                <div className="text-center py-8">Chargement des documents...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom du document</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Généré le</TableHead>
                      <TableHead>Taille</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents?.map((doc: any) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium">{doc.name}</TableCell>
                        <TableCell>
                          <Badge className={getTypeColor(doc.type)}>
                            {doc.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(doc.createdAt).toLocaleDateString('fr-CA')}
                        </TableCell>
                        <TableCell>{doc.size || 'N/A'}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <Download className="h-4 w-4 mr-1" />
                              Télécharger
                            </Button>
                            <Button size="sm" variant="outline">
                              <Mail className="h-4 w-4" />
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

        <TabsContent value="qr-generator">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Générateur de codes QR pour badges
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Configuration du QR Code</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">URL ou texte</label>
                      <Input placeholder="https://azirm.ca/verify/badge-123" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Taille</label>
                      <Select defaultValue="256">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="128">128x128</SelectItem>
                          <SelectItem value="256">256x256</SelectItem>
                          <SelectItem value="512">512x512</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Format</label>
                      <Select defaultValue="png">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="png">PNG</SelectItem>
                          <SelectItem value="svg">SVG</SelectItem>
                          <SelectItem value="pdf">PDF</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button className="w-full">
                      <QrCode className="h-4 w-4 mr-2" />
                      Générer le QR Code
                    </Button>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-4">Aperçu</h3>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <QrCode className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">Le QR code apparaîtra ici</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </Layout>
  );
}