// This file is deprecated - all data now comes from Supabase
// DO NOT USE - Only Supabase data is allowed

export const mockDashboardSummary = {
  donationsToday: 0,
  donationsWeekly: 0,
  activeAgents: 0,
  conversionRate: 0
};

export const mockAgentLocations = [
  {
    id: 1,
    latitude: 34.0522,
    longitude: -118.2437,
    status: "active",
    collectorName: "Sarah Johnson"
  },
  {
    id: 2,
    latitude: 34.0548,
    longitude: -118.2500,
    status: "collected",
    collectorName: "Michael Chen"
  },
  {
    id: 3,
    latitude: 34.0600,
    longitude: -118.2400,
    status: "refused",
    collectorName: "James Wilson"
  },
  {
    id: 4,
    latitude: 34.0580,
    longitude: -118.2590,
    status: "absent",
    collectorName: "Emily Rodriguez"
  },
  {
    id: 5,
    latitude: 34.0495,
    longitude: -118.2300,
    status: "collected",
    collectorName: "Robert Kim"
  }
];

export const mockCollectors = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah@azirm.org",
    status: "active",
    walletBalance: 450.75,
    totalCollected: 3240,
    rating: 4.8,
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80"
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "michael@azirm.org",
    status: "active",
    walletBalance: 380.25,
    totalCollected: 2985,
    rating: 4.6,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80"
  },
  {
    id: 3,
    name: "James Wilson",
    email: "james@azirm.org",
    status: "active",
    walletBalance: 325.50,
    totalCollected: 2452,
    rating: 4.4,
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80"
  },
  {
    id: 4,
    name: "Emily Rodriguez",
    email: "emily@azirm.org",
    status: "training",
    walletBalance: 280.00,
    totalCollected: 2110,
    rating: 4.3,
    avatar: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80"
  },
  {
    id: 5,
    name: "Robert Kim",
    email: "robert@azirm.org",
    status: "inactive",
    walletBalance: 195.25,
    totalCollected: 1876,
    rating: 4.1,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80"
  }
];

export const mockTransactions = [
  {
    id: 1,
    donorName: "John Doe",
    donorEmail: "johndoe@example.com",
    collectorName: "Sarah Johnson",
    amount: 120.00,
    method: "Credit Card",
    date: "Today, 2:34 PM",
    status: "completed"
  },
  {
    id: 2,
    donorName: "Anna Wilson",
    donorEmail: "anna@example.com",
    collectorName: "Michael Chen",
    amount: 75.50,
    method: "PayPal",
    date: "Today, 1:21 PM",
    status: "completed"
  },
  {
    id: 3,
    donorName: "Tom Miller",
    donorEmail: "tom@example.com",
    collectorName: "Emily Rodriguez",
    amount: 250.00,
    method: "Cash",
    date: "Today, 11:15 AM",
    status: "completed"
  },
  {
    id: 4,
    donorName: "Sandra Lee",
    donorEmail: "sandra@example.com",
    collectorName: "James Wilson",
    amount: 100.00,
    method: "Credit Card",
    date: "Today, 10:08 AM",
    status: "completed"
  },
  {
    id: 5,
    donorName: "Robert Brown",
    donorEmail: "robert@example.com",
    collectorName: "Robert Kim",
    amount: 85.00,
    method: "PayPal",
    date: "Yesterday, 4:23 PM",
    status: "pending"
  }
];

export const mockApplicants = [
  {
    id: 1,
    fullName: "Jessica Adams",
    email: "jessica@example.com",
    phone: "+1 (555) 123-4567",
    source: "indeed",
    status: "new",
    createdAt: "2023-08-15T14:22:30Z"
  },
  {
    id: 2,
    fullName: "Marcus Johnson",
    email: "marcus@example.com",
    phone: "+1 (555) 234-5678",
    source: "linkedin",
    status: "reviewed",
    createdAt: "2023-08-14T09:15:45Z"
  },
  {
    id: 3,
    fullName: "Sophia Garcia",
    email: "sophia@example.com",
    phone: "+1 (555) 345-6789",
    source: "direct",
    status: "interview",
    createdAt: "2023-08-12T16:30:00Z"
  },
  {
    id: 4,
    fullName: "David Kim",
    email: "david@example.com",
    phone: "+1 (555) 456-7890",
    source: "referral",
    status: "accepted",
    createdAt: "2023-08-10T11:45:20Z"
  },
  {
    id: 5,
    fullName: "Emma Thompson",
    email: "emma@example.com",
    phone: "+1 (555) 567-8901",
    source: "indeed",
    status: "rejected",
    createdAt: "2023-08-08T10:10:10Z"
  }
];

export const mockTrainings = [
  {
    id: 1,
    title: "Field Donation Collection Training",
    description: "Basic training on collection procedures, donor interaction, and ethical guidelines.",
    moduleCount: 5
  },
  {
    id: 2,
    title: "Safety and Security",
    description: "Safety protocols, conflict management, and emergency procedures.",
    moduleCount: 3
  },
  {
    id: 3,
    title: "Advanced Communication Skills",
    description: "Advanced training on donor communication and negotiation.",
    moduleCount: 4
  }
];

export const mockNotifications = [
  {
    id: 1,
    title: "New Donation Received",
    message: "You have received a new donation of CAD 100.",
    read: false,
    type: "info",
    createdAt: "2023-08-16T14:30:00Z"
  },
  {
    id: 2,
    title: "Training Update",
    message: "Your training progress has been updated. Check your dashboard.",
    read: false,
    type: "success",
    createdAt: "2023-08-15T09:45:00Z"
  },
  {
    id: 3,
    title: "Weekly Report Available",
    message: "The weekly report is now available for review.",
    read: true,
    type: "info",
    createdAt: "2023-08-14T16:20:00Z"
  },
  {
    id: 4,
    title: "New Collector Assigned",
    message: "A new collector has been assigned to your team.",
    read: true,
    type: "info",
    createdAt: "2023-08-12T11:15:00Z"
  },
  {
    id: 5,
    title: "System Maintenance",
    message: "The system will undergo maintenance tonight from 2-4 AM.",
    read: false,
    type: "warning",
    createdAt: "2023-08-10T08:30:00Z"
  }
];

export const mockOrganizations = [
  {
    id: 1,
    name: "Association Khouna",
    description: "Nonprofit organization managing field donation operations",
    logo: "https://via.placeholder.com/40x40?text=AZ",
    primaryColor: "#3B82F6"
  },
  {
    id: 2,
    name: "Hope Foundation",
    description: "Supporting communities through local fundraising",
    logo: null,
    primaryColor: "#10B981"
  },
  {
    id: 3,
    name: "GivingHands",
    description: "International aid and community support organization",
    logo: null,
    primaryColor: "#F59E0B"
  }
];
