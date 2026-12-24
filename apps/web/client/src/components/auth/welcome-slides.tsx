import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, Star, Zap, Award, Book, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WelcomeSlide {
  title: string;
  description: string;
  color: string;
  icon: React.ReactNode;
  image?: string;
  gradient?: string;
}

const WelcomeSlides: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [autoplayEnabled, setAutoplayEnabled] = useState(true);

  const slides: WelcomeSlide[] = [
    {
      title: "Bienvenue sur la plateforme Association Khouna",
      description: "Votre solution complète pour la gestion des collecteurs, des dons et du recrutement.",
      color: "from-indigo-500 to-purple-500",
      icon: <Star className="h-12 w-12 text-white" />,
      gradient: "bg-gradient-to-r from-indigo-500 to-purple-500",
    },
    {
      title: "Suivi en temps réel",
      description: "Localisez et suivez vos collecteurs sur le terrain grâce à notre système de géolocalisation avancé.",
      color: "from-emerald-500 to-teal-500",
      icon: <MapPin className="h-12 w-12 text-white" />,
      gradient: "bg-gradient-to-r from-emerald-500 to-teal-500",
    },
    {
      title: "Formation et certification",
      description: "Offrez à vos collecteurs des parcours de formation personnalisés et certifiez leurs compétences.",
      color: "from-amber-500 to-orange-500",
      icon: <Book className="h-12 w-12 text-white" />,
      gradient: "bg-gradient-to-r from-amber-500 to-orange-500",
    },
    {
      title: "Gamification et motivation",
      description: "Motivez vos équipes grâce à un système de récompenses, badges et classements dynamiques.",
      color: "from-blue-500 to-cyan-500",
      icon: <Award className="h-12 w-12 text-white" />,
      gradient: "bg-gradient-to-r from-blue-500 to-cyan-500",
    },
    {
      title: "Analyses avancées",
      description: "Prenez des décisions éclairées grâce à nos tableaux de bord d'analyse de performance et rapports détaillés.",
      color: "from-rose-500 to-pink-500",
      icon: <Zap className="h-12 w-12 text-white" />,
      gradient: "bg-gradient-to-r from-rose-500 to-pink-500",
    },
  ];

  // Auto-advance slides
  useEffect(() => {
    if (!autoplayEnabled) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [autoplayEnabled, slides.length]);

  // Pause autoplay when user interacts
  const handleManualChange = (index: number) => {
    setAutoplayEnabled(false);
    setCurrentSlide(index);
    
    // Resume autoplay after 10 seconds of inactivity
    const timeout = setTimeout(() => setAutoplayEnabled(true), 10000);
    return () => clearTimeout(timeout);
  };

  // Navigate to next slide
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setAutoplayEnabled(false);
  };

  // Navigate to previous slide
  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setAutoplayEnabled(false);
  };

  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl">
      {/* Background gradient that changes with slides */}
      <div 
        className={cn(
          "absolute inset-0 transition-all duration-700 ease-in-out",
          slides[currentSlide].gradient
        )}
      />
      
      {/* Overlay pattern */}
      <div className="absolute inset-0 opacity-20" 
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.2\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
        }}
      />
      
      {/* Content */}
      <div className="relative h-full flex flex-col justify-between p-8 text-white">
        {/* Top section with Association Khouna logo */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center">
            <Heart className="h-6 w-6 mr-2" />
            <span className="text-xl font-bold">Association Khouna</span>
          </div>
        </div>
        
        {/* Main content area */}
        <div className="flex-grow flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-md"
            >
              <div className="mb-6 flex justify-center">
                <div className="p-4 rounded-full bg-white/20 backdrop-blur-sm">
                  {slides[currentSlide].icon}
                </div>
              </div>
              <h2 className="text-2xl font-bold mb-4">{slides[currentSlide].title}</h2>
              <p className="text-white/80">{slides[currentSlide].description}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        
        {/* Slide navigation */}
        <div className="flex flex-col items-center mt-8">
          <div className="flex space-x-2 mb-4">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => handleManualChange(index)}
                className={cn(
                  "w-3 h-3 rounded-full transition-all",
                  currentSlide === index ? "bg-white scale-110" : "bg-white/50 hover:bg-white/70"
                )}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
          
          <div className="flex space-x-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20 rounded-full"
              onClick={prevSlide}
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20 rounded-full"
              onClick={nextSlide}
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeSlides;