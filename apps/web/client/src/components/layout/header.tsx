import React from "react";
import { Globe, Smartphone, Download } from "lucide-react";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NotificationBell } from "@/components/notifications/notification-bell";
import ProfileDropdown from "@/components/profile/profile-dropdown";
import { ThemeToggle } from "@/components/theme/theme-toggle";

interface HeaderProps {
  toggleSidebar: () => void;
  user: {
    id: number;
    name: string;
    role: string;
    avatar: string;
  };
}

const getTitleFromPath = (path: string, t: Function): string => {
  switch (path) {
    case "/":
      return t("common.dashboard");
    case "/map":
      return t("common.map");
    case "/collectors":
      return t("common.collectors");
    case "/recruitment":
      return t("common.recruitment");
    case "/wallets":
      return t("common.wallets");
    case "/training":
      return t("common.training");
    case "/notifications":
      return t("common.notifications");
    case "/settings":
      return t("common.settings");
    default:
      return t("common.dashboard");
  }
};

const Header: React.FC<HeaderProps> = ({ toggleSidebar, user }) => {
  const [location] = useLocation();
  const { t, i18n } = useTranslation();
  // Pasar la función t como segundo argumento
  const pageTitle = getTitleFromPath(location, (key: string) => t(key));
  
  const changeLanguage = (language: string) => {
    i18n.changeLanguage(language);
  };
  
  return (
    <>
      {/* Mobile Navigation Header */}
      <div className="md:hidden fixed top-0 left-0 w-full bg-white dark:bg-zinc-900 z-50 border-b border-gray-100 dark:border-zinc-800 shadow-sm px-4 py-3 flex flex-col h-auto">
        {/* Top bar with menu button and logo */}
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center">
            <button id="mobile-menu-button" className="mr-3 p-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors" onClick={toggleSidebar}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary dark:text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <img src="/images/azirm-logo.png" alt="AZIRM Logo" className="h-9 w-auto" />
          </div>
          <div className="flex items-center space-x-2">
            {/* Language selector for mobile */}
            <DropdownMenu>
              <DropdownMenuTrigger className="p-2 rounded-full hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors">
                <Globe className="h-5 w-5 text-gray-600 dark:text-gray-300" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => changeLanguage('en')}>
                  {t("settings.english")}
                  {i18n.language === 'en' && (
                    <span className="ml-2 text-primary">✓</span>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage('fr')}>
                  {t("settings.french")}
                  {i18n.language === 'fr' && (
                    <span className="ml-2 text-primary">✓</span>
                  )}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* Theme toggle */}
            <ThemeToggle />
            
            {/* Mobile app download for mobile */}
            <a 
              href="/mobile-download" 
              className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
            >
              <Smartphone className="h-5 w-5" />
            </a>
            
            {/* Notification bell for mobile */}
            <NotificationBell userId={user.id} />
            <ProfileDropdown />
          </div>
        </div>
        
        {/* Mobile search bar */}
        <div className="pb-3 pt-1 px-1">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
              <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input 
              type="search" 
              className="w-full py-2.5 pl-12 pr-4 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl text-base text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary shadow-sm transition-all duration-200" 
              placeholder={t("common.search")} 
            />
          </div>
        </div>
      </div>

      {/* Desktop Navigation Header */}
      <header className="hidden md:flex items-center justify-between bg-white dark:bg-zinc-900 border-b border-gray-100 dark:border-zinc-800 px-6 py-4 shadow-sm">
        <div className="flex items-center">
          <div className="hidden">
            {/* Header text removed per user request */}
            {/* Hamburger menu button removed per user request */}
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Search bar - Larger and improved */}
          <div className="relative mr-4 hidden lg:block w-80">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
              <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input 
              type="search" 
              className="w-full py-2.5 pl-12 pr-4 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl text-base text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary shadow-sm transition-all duration-200" 
              placeholder={t("common.search")} 
            />
          </div>
          
          {/* Language Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger className="p-2 rounded-full text-gray-600 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors">
              <Globe className="h-5 w-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => changeLanguage('en')}>
                {t("settings.english")}
                {i18n.language === 'en' && (
                  <span className="ml-2 text-primary">✓</span>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => changeLanguage('fr')}>
                {t("settings.french")}
                {i18n.language === 'fr' && (
                  <span className="ml-2 text-primary">✓</span>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* Theme toggle */}
          <ThemeToggle />
          
          {/* Mobile App Download */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <a 
                  href="/downloads/download-instructions.html" 
                  target="_blank"
                  className="p-2 rounded-full text-gray-600 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Smartphone className="h-5 w-5" />
                </a>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t("common.downloadCollectorApp")}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          {/* Notification button */}
          <div className="relative">
            <NotificationBell userId={user.id} />
          </div>
          
          {/* User menu */}
          <ProfileDropdown />
        </div>
      </header>
    </>
  );
};

export default Header;
