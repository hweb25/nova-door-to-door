import React from "react";
import { Helmet } from "react-helmet";

interface PageProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  className?: string;
}

export function Page({ 
  children, 
  title, 
  description, 
  className = "container py-6" 
}: PageProps) {
  return (
    <>
      <Helmet>
        {title && <title>{title} | Association Khouna</title>}
        {description && <meta name="description" content={description} />}
      </Helmet>
      <div className={className}>
        {children}
      </div>
    </>
  );
}