import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, ChevronLeft, ChevronRight, User, Lock, Shield, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";



// Login form validation schema
const loginSchema = z.object({
  email: z.string().min(1, "L'email est requis").email("Format d'email invalide"),
  password: z.string().min(1, "Le mot de passe est requis"),
});

// Registration form validation schema
const registerSchema = z.object({
  email: z.string().min(1, "L'email est requis").email("Format d'email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  fullName: z.string().min(1, "Le nom complet est requis"),
  role: z.string().min(1, "Le rôle est requis"),
});

// Welcome slides content
const welcomeSlides = [
  {
    title: "Ta main offre l'espoir",
    description: "Chaque geste compte pour aider les enfants et familles dans des situations vulnérables",
    image: "/assets/slides/image1.jpg", 
  },
  {
    title: "Collecte et distribution",
    description: "Nos collecteurs travaillent pour recueillir et distribuer des produits essentiels pour les familles dans le besoin",
    image: "/assets/slides/image2.jpg",
  },
  {
    title: "Main dans la main, l'espoir se construit",
    description: "Ensemble, construisons un avenir meilleur pour les communautés défavorisées du Québec",
    image: "/assets/slides/image3.jpg",
  },
];

export default function AuthPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, loginMutation, registerMutation } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showWelcomeSlides, setShowWelcomeSlides] = useState(true);

  // Redirect if already logged in
  useEffect(() => {
    console.log("Auth page loaded, user state:", user);
    if (user) {
      console.log("User is logged in, redirecting to dashboard");
      navigate("/");
    } else {
      console.log("User is not logged in, staying on auth page");
    }
  }, [user, navigate]);

  // Login form setup
  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Registration form setup
  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      fullName: "",
      role: "user",
    },
  });

  // Handle login form submission
  const onLoginSubmit = (values: z.infer<typeof loginSchema>) => {
    console.log("Login attempt with:", values);
    
    // Try login with the provided email and password
    loginMutation.mutate(values, {
      onSuccess: (data) => {
        console.log("Login successful:", data);
      },
      onError: (error) => {
        console.error("Login error:", error);
        toast({
          title: "Erreur de connexion",
          description: error.message || "Vérifiez vos identifiants et réessayez.",
          variant: "destructive",
        });
      }
    });
  };

  // Handle registration form submission
  const onRegisterSubmit = (values: z.infer<typeof registerSchema>) => {
    // Adapter les valeurs du formulaire au format RegisterData attendu
    const registerData = {
      email: values.email,
      password: values.password,
      fullName: values.fullName,
      role: values.role
    };
    
    registerMutation.mutate(registerData, {
      onError: (error) => {
        toast({
          title: "Erreur d'inscription",
          description: error.message || "Impossible de créer un compte avec ces informations.",
          variant: "destructive",
        });
      }
    });
  };

  // Handle navigation between welcome slides
  const handleNextSlide = () => {
    if (currentSlide < welcomeSlides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      setShowWelcomeSlides(false);
    }
  };

  const handlePrevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  // Skip welcome slides
  const handleSkipSlides = () => {
    setShowWelcomeSlides(false);
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-primary/5 to-background">
      {/* Left side - Association Khouna content */}
      <div className="w-full md:w-1/2 p-6 flex flex-col justify-center bg-primary text-white">
        <div className="mx-auto max-w-md p-6">
          <div className="mb-8">
            <div className="bg-white/10 backdrop-blur-sm p-3 inline-block rounded-lg mb-4">
              <img 
                src="/assets/azirm-logo.png" 
                alt="Association Khouna" 
                className="h-12"
              />
            </div>
            
            <h1 className="text-3xl font-bold mb-2">
              Collecte <span className="text-yellow-300">Intelligente</span>
            </h1>
            <h2 className="text-2xl font-semibold mb-6">
              pour les Communautés
            </h2>
            
            <p className="text-white/80 mb-8">
              Nous améliorons nos campagnes avec des analyses avancées alimentées par l'intelligence artificielle.
            </p>
            
            <div className="space-y-4 mt-12">
              <div className="flex items-center gap-4">
                <div className="bg-yellow-400 rounded-full w-10 h-10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold">Analyse complète des métriques</h3>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="bg-yellow-400 rounded-full w-10 h-10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold">Optimisation de rendement</h3>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="bg-yellow-400 rounded-full w-10 h-10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold">Génération automatique de rapports</h3>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="bg-yellow-400 rounded-full w-10 h-10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold">Efficience et contrôle automatisé</h3>
                </div>
              </div>
            </div>
            
            <div className="flex mt-12 gap-4">
              <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12.001 2C6.47813 2 2.00098 6.47715 2.00098 12C2.00098 16.9913 5.65783 21.1283 10.4385 21.8785V14.8906H7.89941V12H10.4385V9.79688C10.4385 7.29063 11.9314 5.90625 14.2156 5.90625C15.3097 5.90625 16.4541 6.10156 16.4541 6.10156V8.5625H15.1931C13.9509 8.5625 13.5635 9.33334 13.5635 10.1242V12H16.3369L15.8936 14.8906H13.5635V21.8785C18.3441 21.1283 22.001 16.9913 22.001 12C22.001 6.47715 17.5238 2 12.001 2Z"/>
                </svg>
              </a>
              <a href="https://www.google.com" target="_blank" rel="noopener noreferrer" className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21.8301 10.2H12.0001V14.1H17.6001C17.4001 15.3 16.7001 16.4 15.6001 17.1C14.5001 17.8 13.0001 18.1 12.0001 18.1C9.30006 18.1 7.00006 16.4 6.20006 14C5.50006 12 5.90006 9.7 7.30006 8C8.60006 6.5 10.7001 5.7 12.7001 6.3C13.9001 6.7 14.9001 7.6 15.6001 8.5L18.5001 5.8C16.9001 4.2 14.8001 3.1 12.5001 3C9.10006 2.7 5.80006 4.2 3.90006 7.1C1.40006 10.7 1.90006 15.6 5.10006 18.5C7.40006 20.6 10.8001 21.3 13.9001 20.7C16.4001 20.2 18.6001 18.5 19.9001 16.3C21.3001 13.9 21.6001 11 21.7001 8.7C21.8301 9.2 21.8301 9.7 21.8301 10.2Z"/>
                </svg>
              </a>
              <a href="https://www.tiktok.com" target="_blank" rel="noopener noreferrer" className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743l-.002-.001.002.001a2.895 2.895 0 0 1 3.183-4.51v-3.5a6.329 6.329 0 0 0-5.394 10.692 6.33 6.33 0 0 0 10.857-4.424V8.687a8.182 8.182 0 0 0 4.773 1.526V6.79a4.831 4.831 0 0 1-1.003-.104z"/>
                </svg>
              </a>
              <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer" className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21.543 6.498C22 8.28 22 12 22 12C22 12 22 15.72 21.543 17.502C21.289 18.487 20.546 19.262 19.605 19.524C17.896 20 12 20 12 20C12 20 6.107 20 4.395 19.524C3.45 19.258 2.708 18.484 2.457 17.502C2 15.72 2 12 2 12C2 12 2 8.28 2.457 6.498C2.711 5.513 3.454 4.738 4.395 4.476C6.107 4 12 4 12 4C12 4 17.896 4 19.605 4.476C20.55 4.742 21.292 5.516 21.543 6.498ZM10 15.5L16 12L10 8.5V15.5Z"/>
                </svg>
              </a>
              <a href="https://www.azirm.ca" target="_blank" rel="noopener noreferrer" className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.486 2 2 6.486 2 12C2 17.514 6.486 22 12 22C17.514 22 22 17.514 22 12C22 6.486 17.514 2 12 2ZM10.001 16.413L6.288 12.708L7.7 11.292L9.999 13.587L16.295 7.293L17.712 8.707L10.001 16.413Z"/>
                </svg>
              </a>
            </div>
            
            <div className="mt-12 text-xs text-white/50">
              © 2025 Association Khouna - Tous les droits réservés
            </div>
          </div>
        </div>
      </div>
      
      {/* Right side - Auth form */}
      <div className="hidden md:flex md:w-1/2 flex-col items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-right mb-4">
            <button className="px-4 py-1 text-sm text-primary border border-primary rounded-md hover:bg-primary/5 transition-colors">
              Créer nouveau
            </button>
          </div>
          
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">Bienvenue</h2>
            <p className="text-gray-500">Accède à ton compte pour continuer</p>
          </div>
          
          <Form {...loginForm}>
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
              <FormField
                control={loginForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700">Courriel électronique</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          placeholder="Votre email" 
                          className="pl-10 bg-white rounded-lg border-gray-200" 
                          {...field} 
                        />
                        <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={loginForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-center">
                      <FormLabel className="text-gray-700">Mot de passe</FormLabel>
                      <button 
                        type="button" 
                        onClick={() => alert('Fonction de réinitialisation du mot de passe à venir')}
                        className="text-sm text-primary hover:text-primary/80"
                      >
                        Mot de passe oublié ?
                      </button>
                    </div>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          type="password" 
                          placeholder="•••••••••" 
                          className="pl-10 bg-white rounded-lg border-gray-200" 
                          {...field} 
                        />
                        <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-white rounded-lg py-3 mt-6"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Connexion en cours...
                  </>
                ) : "Se connecter"}
              </Button>
            </form>
          </Form>
          

        </div>
      </div>
      
      {/* Mobile login form - Only visible on small screens */}
      <div className="flex flex-col md:hidden p-6 pt-12 items-center">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="bg-white/10 backdrop-blur-sm p-2 inline-block rounded-lg mb-2">
              <img 
                src="/assets/azirm-logo.png" 
                alt="Association Khouna" 
                className="h-10"
              />
            </div>
            <h2 className="text-xl font-bold">Bienvenue</h2>
            <p className="text-gray-500 text-sm">Accède à ton compte pour continuer</p>
          </div>
          
          <Form {...loginForm}>
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
              <FormField
                control={loginForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700">Courriel électronique</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          placeholder="Votre email" 
                          className="pl-10 bg-white rounded-lg border-gray-200" 
                          {...field} 
                        />
                        <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={loginForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-center">
                      <FormLabel className="text-gray-700">Mot de passe</FormLabel>
                      <button 
                        type="button" 
                        onClick={() => alert('Fonction de réinitialisation du mot de passe à venir')}
                        className="text-xs text-primary hover:text-primary/80"
                      >
                        Mot de passe oublié ?
                      </button>
                    </div>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          type="password" 
                          placeholder="•••••••••" 
                          className="pl-10 bg-white rounded-lg border-gray-200" 
                          {...field} 
                        />
                        <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-white rounded-lg py-3 mt-6"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Connexion en cours...
                  </>
                ) : "Se connecter"}
              </Button>
            </form>
          </Form>
          

        </div>
      </div>
    </div>
  );
}