import React from "react";
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface AnimatedToasterProps {
  className?: string;
}

const ICONS = {
  success: <CheckCircle className="h-5 w-5 text-green-500" />,
  error: <AlertCircle className="h-5 w-5 text-red-500" />,
  warning: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
  info: <Info className="h-5 w-5 text-blue-500" />,
  loading: (
    <svg className="animate-spin h-5 w-5 text-purple-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  ),
};

const getToastIcon = (variant?: string) => {
  switch (variant) {
    case "success":
      return ICONS.success;
    case "error":
      return ICONS.error;
    case "warning":
      return ICONS.warning;
    case "loading":
      return ICONS.loading;
    case "info":
    default:
      return ICONS.info;
  }
};

const getToastStyles = (variant?: string) => {
  switch (variant) {
    case "success":
      return "bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800";
    case "error":
      return "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800";
    case "warning":
      return "bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800";
    case "loading":
      return "bg-purple-50 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800";
    case "info":
    default:
      return "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800";
  }
};

export function AnimatedToaster({ className }: AnimatedToasterProps) {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      <AnimatePresence mode="sync">
        {toasts.map(function ({ id, title, description, action, ...props }) {
          const variant = props.variant as string;
          const toastIcon = getToastIcon(variant);
          const toastStyles = getToastStyles(variant);

          return (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              <Toast
                className={`flex border ${toastStyles} shadow-lg backdrop-blur-sm dark:text-white`}
                {...props}
              >
                <div className="flex w-full">
                  <div className="flex-shrink-0 p-3">{toastIcon}</div>
                  <div className="flex-1 p-3 pl-0">
                    {title && <ToastTitle className="font-medium">{title}</ToastTitle>}
                    {description && (
                      <ToastDescription className="text-sm opacity-90">
                        {description}
                      </ToastDescription>
                    )}
                  </div>
                  {action}
                  <ToastClose className="absolute right-2 top-2 rounded-md p-1 text-foreground/50 hover:text-foreground">
                    <X className="h-4 w-4" />
                  </ToastClose>
                </div>
              </Toast>
            </motion.div>
          );
        })}
      </AnimatePresence>
      <ToastViewport className="p-4" />
    </ToastProvider>
  );
}

export { useToast };