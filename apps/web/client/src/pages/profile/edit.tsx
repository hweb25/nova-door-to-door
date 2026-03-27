import React, { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Upload, Image } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import Layout from '@/components/layout';
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// Schéma de validation du formulaire
const formSchema = z.object({
  fullName: z.string().min(2, { message: "Le nom complet doit contenir au moins 2 caractères" }),
  email: z.string().email({ message: "Adresse email invalide" }),
  phoneNumber: z.string().optional(),
  profileImage: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const EditProfilePage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("url");
  
  // Rediriger si l'utilisateur n'est pas connecté
  if (!user) {
    return <div>Chargement...</div>;
  }

  const initials = user.fullName
    ? user.fullName
        .split(' ')
        .map(name => name[0])
        .join('')
        .toUpperCase()
    : user.username.substring(0, 2).toUpperCase();

  // Configurer le formulaire avec les valeurs actuelles de l'utilisateur
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: user.fullName || "",
      email: user.email || "",
      phoneNumber: user.phoneNumber || "",
      profileImage: user.profileImage || "",
    },
  });

  // Mutation pour mettre à jour le profil
  const updateProfileMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      // Si une image a été téléchargée, on utilise cette URL
      if (uploadedImage) {
        data.profileImage = uploadedImage;
      }
      
      const response = await apiRequest("PATCH", `/api/users/${user.id}`, data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erreur lors de la mise à jour du profil");
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Profil mis à jour",
        description: "Vos informations ont été mises à jour avec succès",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      navigate('/profile');
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Fonction pour gérer l'upload d'image
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Vérifier la taille du fichier (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Fichier trop volumineux",
        description: "L'image ne doit pas dépasser 5 Mo",
        variant: "destructive",
      });
      return;
    }

    // Vérifier le type de fichier
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Format non supporté",
        description: "Veuillez sélectionner une image (jpg, png, gif, etc.)",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      // Créer un FormData pour envoyer le fichier
      const formData = new FormData();
      formData.append('profileImage', file);

      // Envoyer le fichier au serveur
      const response = await fetch(`/api/users/${user.id}/upload-profile-image`, {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erreur lors de l'upload de l'image");
      }

      const data = await response.json();
      setUploadedImage(data.imageUrl);
      
      toast({
        title: "Image téléchargée",
        description: "Votre photo de profil a été téléchargée avec succès",
      });
    } catch (error) {
      console.error("Erreur lors de l'upload:", error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de l'upload de l'image",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Afficher la prévisualisation de l'image
  const currentProfileImage = uploadedImage || user.profileImage;
  
  // Soumission du formulaire
  const onSubmit = (data: FormValues) => {
    // Inclure l'URL d'image téléchargée dans les données du formulaire
    // S'assurer que les types correspondent exactement à FormValues
    const formData: FormValues = {
      ...data,
      profileImage: currentProfileImage || ""
    };
    updateProfileMutation.mutate(formData);
  };

  // Gérer le clic sur le bouton parcourir
  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  // Navigation vers la page de changement de mot de passe
  const goToChangePassword = () => {
    navigate('/profile/password');
  };

  return (
    <Layout disableSidebar={true}>
      <div className="container mx-auto py-8">
        <div className="flex items-center mb-6">
          <Button 
            variant="outline" 
            onClick={() => navigate('/profile')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour au profil
          </Button>
          <Separator orientation="vertical" className="mx-4 h-8" />
          <h1 className="text-2xl font-semibold">Modifier mon profil</h1>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Modifier mon profil</CardTitle>
                <CardDescription>Mettez à jour vos informations personnelles</CardDescription>
              </div>
              <Button
                variant="outline"
                onClick={goToChangePassword}
              >
                Changer le mot de passe
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="flex flex-col items-center mb-6">
                  <Avatar className="h-24 w-24 mb-4 border border-primary/20">
                    <AvatarImage src={currentProfileImage || ""} />
                    <AvatarFallback className="text-2xl bg-primary-100 text-primary-700">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <Tabs defaultValue="upload" className="w-full max-w-md" value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="upload">Télécharger</TabsTrigger>
                      <TabsTrigger value="url">URL</TabsTrigger>
                    </TabsList>
                    <TabsContent value="upload" className="space-y-4 pt-4">
                      <div className="flex flex-col items-center">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          className="hidden"
                          accept="image/*"
                        />
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={handleBrowseClick}
                          disabled={isUploading}
                          className="w-full"
                        >
                          {isUploading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Upload className="mr-2 h-4 w-4" />
                          )}
                          {isUploading ? "Téléchargement en cours..." : "Parcourir..."}
                        </Button>
                        <p className="text-sm text-gray-500 mt-2">
                          Formats acceptés: JPG, PNG, GIF (max 5 Mo)
                        </p>
                        {uploadedImage && (
                          <div className="mt-4 text-center text-sm text-green-600">
                            Image téléchargée avec succès
                          </div>
                        )}
                      </div>
                    </TabsContent>
                    <TabsContent value="url" className="space-y-4 pt-4">
                      <FormField
                        control={form.control}
                        name="profileImage"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>URL de la photo de profil</FormLabel>
                            <FormControl>
                              <Input placeholder="URL de l'image" {...field} />
                            </FormControl>
                            <FormDescription>
                              Entrez l'URL d'une image pour votre photo de profil
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </TabsContent>
                  </Tabs>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom complet</FormLabel>
                        <FormControl>
                          <Input placeholder="Nom complet" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Adresse email</FormLabel>
                        <FormControl>
                          <Input placeholder="Adresse email" type="email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Numéro de téléphone</FormLabel>
                        <FormControl>
                          <Input placeholder="Numéro de téléphone" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => navigate('/profile')}
                    type="button"
                  >
                    Annuler
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={updateProfileMutation.isPending}
                  >
                    {updateProfileMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Enregistrer les modifications
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default EditProfilePage;