import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useSimpleAuth } from "@/hooks/use-simple-auth";
import { 
  User, 
  Settings, 
  LogOut, 
  ChevronDown,
  UserCog,
  Key,
} from "lucide-react";

const ProfileDropdown = () => {
  const { user, logout } = useSimpleAuth();
  const [, navigate] = useLocation();
  const { t } = useTranslation();
  
  if (!user) return null;
  
  const initials = user.full_name
    ? user.full_name
        .split(' ')
        .map(name => name[0])
        .join('')
        .toUpperCase()
    : 'U';
    
  const handleLogout = async () => {
    try {
      await logout();
      navigate('/auth');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/auth');
    }
  };

  const handleOpenProfile = () => {
    navigate('/profile');
  };

  const handleOpenEditProfile = () => {
    navigate('/profile/edit');
  };
  
  const handleOpenChangePassword = () => {
    navigate('/profile/password');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-12 px-3 py-1 flex items-center gap-2">
          <Avatar className="h-9 w-9 border border-border">
            <AvatarImage src={user.profile_image || ""} alt={user.full_name || user.username} />
            <AvatarFallback className="bg-primary-100 text-primary-700">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col items-start text-left">
            <span className="font-medium text-sm">{user.full_name}</span>
            <span className="text-xs text-muted-foreground">
              {user.role === 'admin' ? t('profile.administrator') : user.role}
            </span>
          </div>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>{t('profile.myAccount')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleOpenProfile} className="cursor-pointer">
          <User className="mr-2 h-4 w-4" />
          <span>{t('profile.viewProfile')}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleOpenEditProfile} className="cursor-pointer">
          <UserCog className="mr-2 h-4 w-4" />
          <span>{t('profile.editProfile')}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleOpenChangePassword} className="cursor-pointer">
          <Key className="mr-2 h-4 w-4" />
          <span>{t('profile.changePassword')}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          onClick={handleLogout} 
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>{t('profile.logout')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ProfileDropdown;