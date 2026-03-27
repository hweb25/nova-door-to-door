import React from 'react';
import { useLocation } from 'wouter';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { Mail, Phone, Calendar, UserCog, Key, ArrowLeft } from "lucide-react";
import Layout from '@/components/layout';
import { Separator } from "@/components/ui/separator";
import { formatDate } from '@/lib/utils';

const ProfilePage = () => {
  const { user } = useAuth();
  const [, navigate] = useLocation();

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

  return (
    <Layout disableSidebar={true}>
      <div className="container mx-auto py-8">
        <div className="flex items-center mb-6">
          <Button 
            variant="outline" 
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour au tableau de bord
          </Button>
          <Separator orientation="vertical" className="mx-4 h-8" />
          <h1 className="text-2xl font-semibold">Profil Utilisateur</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profil principal */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Profil Utilisateur</CardTitle>
              <CardDescription>Consultez et gérez vos informations personnelles</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row gap-6">
              <div className="md:w-1/3 flex flex-col items-center">
                <Avatar className="h-28 w-28 border border-primary/20">
                  <AvatarImage src={user.profileImage || ""} />
                  <AvatarFallback className="text-2xl bg-primary-100 text-primary-700">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="mt-4 text-center">
                  <h3 className="text-lg font-medium">{user.fullName}</h3>
                  <p className="text-sm text-muted-foreground capitalize">{user.role}</p>
                </div>
              </div>
              
              <div className="md:w-2/3">
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Adresse email</p>
                      <p className="font-medium">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Téléphone</p>
                      <p className="font-medium">{user.phoneNumber || 'Non spécifié'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Membre depuis</p>
                      <p className="font-medium">{formatDate(user.createdAt)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => navigate('/profile/edit')}
              >
                <UserCog className="mr-2 h-4 w-4" />
                Modifier mes informations
              </Button>
              <Button 
                variant="outline"
                onClick={() => navigate('/profile/password')}
              >
                <Key className="mr-2 h-4 w-4" />
                Changer le mot de passe
              </Button>
            </CardFooter>
          </Card>

          {/* Section d'activité récente ou statistiques */}
          <Card>
            <CardHeader>
              <CardTitle>Statistiques</CardTitle>
              <CardDescription>Aperçu de votre activité</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-primary/5 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">Dernière connexion</p>
                  <p className="font-medium">Aujourd'hui</p>
                </div>
                
                <div className="bg-primary/5 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">Statut du compte</p>
                  <div className="flex items-center">
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500 mr-2"></div>
                    <p className="font-medium">Actif</p>
                  </div>
                </div>
                
                <div className="bg-primary/5 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">Rôle</p>
                  <p className="font-medium capitalize">{user.role}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default ProfilePage;