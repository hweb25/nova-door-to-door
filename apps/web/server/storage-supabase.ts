import { createClient } from '@supabase/supabase-js';

// Configuration avec service role key pour bypass RLS
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  },
  db: {
    schema: 'public'
  }
});
import session from "express-session";

export interface IStorage {
  getUserByUsername(username: string): Promise<any>;
  getUserByEmail(email: string): Promise<any>;
  getUserById(id: number): Promise<any>;
  createUser(userData: any): Promise<any>;
  getCollectorByUserId(userId: number): Promise<any>;
  createCollector(collectorData: any): Promise<any>;
  getAllCollectors(): Promise<any[]>;
  getDonationsByCollector(collectorId: number): Promise<any[]>;
  createDonation(donationData: any): Promise<any>;
  recordCollectorLocation(locationData: any): Promise<any>;
  updateCollectorWallet(collectorId: number, amount: number): Promise<any>;
  recordTransaction(transactionData: any): Promise<any>;
  getAllDonorAddresses(limit?: number, offset?: number, filters?: any): Promise<any[]>;
  getDonorAddressesCount(filters?: any): Promise<number>;
  getDonorAddressById(id: number): Promise<any>;
  createDonorAddress(addressData: any): Promise<any>;
  getUnassignedDonorAddresses(): Promise<any[]>;
  bulkCreateDonorAddresses(addresses: any[]): Promise<any[]>;
  getAllDonations(): Promise<any[]>;
  getUserNotifications(userId: number): Promise<any[]>;
  getUnreadNotificationsCount(userId: number): Promise<number>;
  getTotalDonationsToday(): Promise<number>;
  getTotalDonationsThisWeek(): Promise<number>;
  getActiveAgentsCount(): Promise<number>;
  getRecentCollectorLocations(): Promise<any[]>;
  getCollectorLocations(): Promise<any[]>;
  sessionStore: session.Store;
}

class SupabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new (session as any).MemoryStore();
  }

  async getUserByUsername(username: string) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching user by username:', error);
        return null;
      }
      return data;
    } catch (error) {
      console.error('Error fetching user by username:', error);
      return null;
    }
  }

  async getUserByEmail(email: string) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching user by email:', error);
        return null;
      }
      return data;
    } catch (error) {
      console.error('Error fetching user by email:', error);
      return null;
    }
  }

  async getUserById(id: number) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching user by ID:', error);
        return null;
      }
      return data;
    } catch (error) {
      console.error('Error fetching user by ID:', error);
      return null;
    }
  }

  async createUser(userData: any) {
    try {
      const { data, error } = await supabase
        .from('users')
        .insert(userData)
        .select()
        .single();
      
      if (error) {
        console.error('Error creating user:', error);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async getCollectorByUserId(userId: number) {
    try {
      const { data, error } = await supabase
        .from('collectors')
        .select(`
          *,
          users (*)
        `)
        .eq('user_id', userId)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching collector by user ID:', error);
        return null;
      }
      return data;
    } catch (error) {
      console.error('Error fetching collector by user ID:', error);
      return null;
    }
  }

  async createCollector(collectorData: any) {
    try {
      const { data, error } = await supabase
        .from('collectors')
        .insert(collectorData)
        .select()
        .single();
      
      if (error) {
        console.error('Error creating collector:', error);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('Error creating collector:', error);
      throw error;
    }
  }

  async getAllCollectors() {
    try {
      const { data, error } = await supabase
        .from('collectors')
        .select(`
          *,
          users (*)
        `)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching collectors:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error('Error fetching collectors:', error);
      return [];
    }
  }

  async getDonationsByCollector(collectorId: number) {
    try {
      const { data, error } = await supabase
        .from('donations')
        .select('*')
        .eq('collector_id', collectorId)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching donations by collector:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error('Error fetching donations by collector:', error);
      return [];
    }
  }

  async createDonation(donationData: any) {
    try {
      const { data, error } = await supabase
        .from('donations')
        .insert(donationData)
        .select()
        .single();
      
      if (error) {
        console.error('Error creating donation:', error);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('Error creating donation:', error);
      throw error;
    }
  }

  async recordCollectorLocation(locationData: any) {
    try {
      const { data, error } = await supabase
        .from('collector_locations')
        .insert(locationData)
        .select()
        .single();
      
      if (error) {
        console.error('Error recording collector location:', error);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('Error recording collector location:', error);
      throw error;
    }
  }

  async updateCollectorWallet(collectorId: number, amount: number) {
    try {
      const { data, error } = await supabase
        .from('collectors')
        .update({ wallet_balance: amount.toString() })
        .eq('id', collectorId)
        .select()
        .single();
      
      if (error) {
        console.error('Error updating collector wallet:', error);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('Error updating collector wallet:', error);
      throw error;
    }
  }

  async recordTransaction(transactionData: any) {
    try {
      // Implementation for transaction recording if needed
      return { success: true };
    } catch (error) {
      console.error('Error recording transaction:', error);
      throw error;
    }
  }

  async getAllDonorAddresses(limit: number = 10, offset: number = 0, filters: any = {}) {
    try {
      let query = supabase
        .from('donor_addresses')
        .select('*')
        .range(offset, offset + limit - 1)
        .order('created_at', { ascending: false });

      const { data, error } = await query;
      
      if (error) {
        console.error('Error fetching donor addresses:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error('Error fetching donor addresses:', error);
      return [];
    }
  }

  async getDonorAddressesCount(filters: any = {}) {
    try {
      const { count, error } = await supabase
        .from('donor_addresses')
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.error('Error getting donor addresses count:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Error getting donor addresses count:', error);
      return 0;
    }
  }

  async getDonorAddressById(id: number) {
    try {
      const { data, error } = await supabase
        .from('donor_addresses')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching donor address by ID:', error);
        return null;
      }
      return data;
    } catch (error) {
      console.error('Error fetching donor address by ID:', error);
      return null;
    }
  }

  async createDonorAddress(addressData: any) {
    try {
      const { data, error } = await supabase
        .from('donor_addresses')
        .insert(addressData)
        .select()
        .single();
      
      if (error) {
        console.error('Error creating donor address:', error);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('Error creating donor address:', error);
      throw error;
    }
  }

  async getUnassignedDonorAddresses() {
    try {
      const { data, error } = await supabase
        .from('donor_addresses')
        .select('*')
        .is('assigned_collector_id', null)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching unassigned donor addresses:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error('Error fetching unassigned donor addresses:', error);
      return [];
    }
  }

  async bulkCreateDonorAddresses(addresses: any[]) {
    try {
      const { data, error } = await supabase
        .from('donor_addresses')
        .insert(addresses)
        .select();
      
      if (error) {
        console.error('Error bulk creating donor addresses:', error);
        throw error;
      }
      return data || [];
    } catch (error) {
      console.error('Error bulk creating donor addresses:', error);
      throw error;
    }
  }

  async getAllDonations() {
    try {
      const { data, error } = await supabase
        .from('donations')
        .select(`
          *,
          collectors (
            *,
            users (*)
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching donations:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error('Error fetching donations:', error);
      return [];
    }
  }

  async getUserNotifications(userId: number) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching user notifications:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error('Error fetching user notifications:', error);
      return [];
    }
  }

  async getUnreadNotificationsCount(userId: number) {
    try {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('read', false);
      
      if (error) {
        console.error('Error getting unread notifications count:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Error getting unread notifications count:', error);
      return 0;
    }
  }

  async getTotalDonationsToday() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const { count, error } = await supabase
        .from('donations')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today.toISOString());
      
      if (error) {
        console.error('Error getting total donations today:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Error getting total donations today:', error);
      return 0;
    }
  }

  async getTotalDonationsThisWeek() {
    try {
      const today = new Date();
      const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
      startOfWeek.setHours(0, 0, 0, 0);
      
      const { count, error } = await supabase
        .from('donations')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startOfWeek.toISOString());
      
      if (error) {
        console.error('Error getting total donations this week:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Error getting total donations this week:', error);
      return 0;
    }
  }

  async getActiveAgentsCount() {
    try {
      const { count, error } = await supabase
        .from('collectors')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');
      
      if (error) {
        console.error('Error getting active agents count:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Error getting active agents count:', error);
      return 0;
    }
  }

  async getRecentCollectorLocations() {
    try {
      const { data, error } = await supabase
        .from('collector_locations')
        .select(`
          *,
          collectors (
            *,
            users (*)
          )
        `)
        .order('timestamp', { ascending: false })
        .limit(50);
      
      if (error) {
        console.error('Error fetching recent collector locations:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error('Error fetching recent collector locations:', error);
      return [];
    }
  }

  async getCollectorLocations() {
    try {
      const { data, error } = await supabase
        .from('collector_locations')
        .select(`
          *,
          collectors (
            *,
            users (*)
          )
        `)
        .order('timestamp', { ascending: false });
      
      if (error) {
        console.error('Error getting collector locations:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error('Error getting collector locations:', error);
      return [];
    }
  }
}

export const storage = new SupabaseStorage();