import React, { useState, useEffect } from "react";
import Header from "./header";
import Sidebar from "./sidebar";
import { useMobile } from "@/hooks/use-mobile";
import { useSimpleAuth } from "@/hooks/use-simple-auth";

interface LayoutProps {
  children: React.ReactNode;
  disableSidebar?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, disableSidebar = false }) => {
  const { isMobile } = useMobile();
  const { user } = useSimpleAuth();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  const currentUser = {
    id: user?.id || 1,
    name: user?.full_name || user?.username || "Utilisateur",
    role: user?.role === "admin" ? "Administrateur" : "Utilisateur",
    avatar: user?.profile_image || ""
  };

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const sidebarElement = document.getElementById('sidebar');
      const menuButton = document.getElementById('mobile-menu-button');

      if (!sidebarElement || !menuButton) return;

      const isOutsideSidebar = !sidebarElement.contains(e.target as Node);
      const isNotMenuButton = !menuButton.contains(e.target as Node);

      if (isMobile && isOutsideSidebar && isNotMenuButton && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [sidebarOpen, isMobile]);

  // Update sidebar state based on mobile status
  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  // Calculate main content margin
  const getMainMargin = (): string => {
    if (disableSidebar || isMobile) return '0px';
    return sidebarOpen ? '240px' : '64px';
  };

  return (
    <div className="min-h-screen w-full" style={{ background: 'linear-gradient(135deg, #0B0F1A 0%, #111827 100%)' }}>
      {/* Mobile Header */}
      <div className="md:hidden">
        <Header
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          user={currentUser}
        />
      </div>

      {/* Sidebar */}
      {!disableSidebar && (
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          user={currentUser}
        />
      )}

      {/* Main Content */}
      <main
        className="min-h-screen transition-[margin-left] duration-200"
        style={{ marginLeft: isMobile ? 0 : disableSidebar ? 0 : sidebarOpen ? 240 : 64 }}
      >
        {/* Desktop Header */}
        <div className="hidden md:block">
          <Header
            toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            user={currentUser}
          />
        </div>

        {/* Page Content */}
        <div className="pt-14 md:pt-0 w-full">
          {children}
        </div>
      </main>

      {/* Mobile overlay */}
      {!disableSidebar && isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 backdrop-blur-md"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
