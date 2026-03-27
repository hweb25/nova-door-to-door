import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useNotifications, NotificationType } from '@/hooks/use-notifications';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

const formSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  type: z.string().default('info'),
  recipientType: z.enum(['individual', 'all', 'active']).default('individual'),
  recipientIds: z.array(z.number()).optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface User {
  id: number;
  name: string;
  role: string;
  avatar: string;
}

interface SendNotificationDialogProps {
  onSent?: () => void;
  children?: React.ReactNode;
}

export function SendNotificationDialog({ onSent, children }: SendNotificationDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const { sendNotification } = useNotifications();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      message: '',
      type: 'info',
      recipientType: 'individual',
      recipientIds: [],
    },
  });

  // Mock user data for testing
  const users: User[] = [
    { id: 1, name: 'Mounir Boualam', role: 'Admin', avatar: '/images/mounir_boualam.jpg' },
    { id: 2, name: 'James Wilson', role: 'Supervisor', avatar: '' },
    { id: 3, name: 'Emily Rodriguez', role: 'Recruiter', avatar: '' },
    { id: 4, name: 'Michael Chen', role: 'Accountant', avatar: '' },
    { id: 5, name: 'Sarah Johnson', role: 'Collector', avatar: '' }
  ];
  
  // Mock collectors are the same as users with collector role for this example
  const collectors: User[] = users.filter(user => user.role === 'Collector');

  // Combine users and collectors, removing duplicates
  const allRecipients = [...users];
  if (Array.isArray(collectors)) {
    collectors.forEach((collector: User) => {
      if (!allRecipients.some(user => user.id === collector.id)) {
        allRecipients.push(collector);
      }
    });
  }

  // Reset form when dialog closes
  useEffect(() => {
    if (!isOpen) {
      form.reset();
      setSelectAll(false);
    }
  }, [isOpen, form]);

  // Toggle all recipients
  useEffect(() => {
    if (selectAll) {
      form.setValue('recipientIds', allRecipients.map(user => user.id));
    } else {
      form.setValue('recipientIds', []);
    }
  }, [selectAll, allRecipients, form]);

  // Handle recipient selection
  const toggleRecipient = (userId: number) => {
    const currentSelectedIds = form.getValues('recipientIds') || [];
    const isSelected = currentSelectedIds.includes(userId);
    
    if (isSelected) {
      form.setValue('recipientIds', currentSelectedIds.filter(id => id !== userId));
      setSelectAll(false);
    } else {
      form.setValue('recipientIds', [...currentSelectedIds, userId]);
      if (currentSelectedIds.length + 1 === allRecipients.length) {
        setSelectAll(true);
      }
    }
  };

  // Handle recipient type change
  const handleRecipientTypeChange = (value: string) => {
    form.setValue('recipientType', value as 'individual' | 'all' | 'active');
    
    if (value !== 'individual') {
      form.setValue('recipientIds', []);
    }
  };

  // Submit handler
  const onSubmit = async (values: FormValues) => {
    try {
      await sendNotification({
        title: values.title,
        message: values.message,
        type: values.type as NotificationType,
        recipientType: values.recipientType,
        recipientIds: values.recipientType === 'individual' ? values.recipientIds : undefined,
      });
      
      setIsOpen(false);
      if (onSent) onSent();
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  };

  // Get role badge variant
  const getRoleBadgeVariant = (role: string) => {
    const roleMap: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
      Admin: 'destructive',
      Administrator: 'destructive',
      Supervisor: 'secondary',
      Recruiter: 'secondary',
      Collector: 'outline',
      Agent: 'outline',
      Accountant: 'default',
      Manager: 'secondary',
    };
    
    return roleMap[role] || 'default';
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="default" className="bg-purple-500 hover:bg-purple-600">
            Send Notification
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Send Notification</DialogTitle>
          <DialogDescription>
            Create and send a notification to selected collectors and team members
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Title field */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Notification title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Message field */}
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Notification message" 
                      className="min-h-[100px]" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Type field */}
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select notification type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="info">Information</SelectItem>
                      <SelectItem value="success">Success</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                      <SelectItem value="error">Error</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                      <SelectItem value="update">Update</SelectItem>
                      <SelectItem value="assignment">Assignment</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Recipient type field */}
            <FormField
              control={form.control}
              name="recipientType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Send to</FormLabel>
                  <Select
                    onValueChange={handleRecipientTypeChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select recipients" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="individual">Selected Recipients</SelectItem>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="active">Active Collectors Only</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Recipients selection */}
            {form.watch('recipientType') === 'individual' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <FormLabel>Recipients</FormLabel>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="select-all" 
                      checked={selectAll}
                      onCheckedChange={(checked) => setSelectAll(checked === true)}
                    />
                    <label 
                      htmlFor="select-all" 
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Select All
                    </label>
                  </div>
                </div>
                
                <ScrollArea className="h-[200px] border rounded-md p-4">
                  <div className="space-y-2">
                    {allRecipients.map(user => (
                      <div 
                        key={user.id} 
                        className="flex items-center space-x-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md"
                      >
                        <Checkbox 
                          id={`user-${user.id}`}
                          checked={form.watch('recipientIds')?.includes(user.id) || false}
                          onCheckedChange={() => toggleRecipient(user.id)}
                        />
                        <label 
                          htmlFor={`user-${user.id}`}
                          className="flex items-center flex-1 text-sm cursor-pointer"
                        >
                          <img 
                            src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random`} 
                            alt={user.name}
                            className="w-8 h-8 rounded-full mr-2" 
                          />
                          <span className="font-medium">{user.name}</span>
                          {user.role && (
                            <Badge variant={getRoleBadgeVariant(user.role)} className="ml-2">
                              {user.role}
                            </Badge>
                          )}
                        </label>
                      </div>
                    ))}
                    
                    {allRecipients.length === 0 && (
                      <div className="text-center text-gray-500 py-4">
                        No recipients available
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            )}
            
            <div className="flex justify-end gap-2 pt-4">
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" className="bg-purple-500 hover:bg-purple-600">
                <svg 
                  className="w-4 h-4 mr-2" 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <path d="m22 2-7 20-4-9-9-4Z"/>
                  <path d="M22 2 11 13"/>
                </svg>
                Send Notification
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}