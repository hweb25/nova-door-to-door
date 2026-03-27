import { createClient } from '@supabase/supabase-js';
import session from "express-session";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables. Check your .env file.');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

export interface IStorage {
  getUserByUsername(username: string): Promise<any>;
  getUserByEmail(email: string): Promise<any>;
  getUserById(id: number): Promise<any>;
  getUsersByRole(role: string): Promise<any[]>;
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

class SupabaseDirectStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    // Simple in-memory session store
    const store = new Map();
    this.sessionStore = {
      get: (sid: string, callback: any) => callback(null, store.get(sid)),
      set: (sid: string, session: any, callback: any) => {
        store.set(sid, session);
        callback();
      },
      destroy: (sid: string, callback: any) => {
        store.delete(sid);
        callback();
      },
      length: (callback: any) => callback(null, store.size),
      clear: (callback: any) => {
        store.clear();
        callback();
      },
      touch: (sid: string, session: any, callback: any) => callback()
    } as any;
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
      console.error('Error in getUserByUsername:', error);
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
      console.error('Error in getUserByEmail:', error);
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
        console.error('Error fetching user by id:', error);
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('Error in getUserById:', error);
      return null;
    }
  }

  async getUsersByRole(role: string) {
    try {
      console.log(`=== getUsersByRole called with role: ${role} === (Supabase only)`);
      
      // Use only Supabase
      const { data: supabaseUsers, error } = await supabase
        .from('users')
        .select('id, full_name, username, email, role')
        .eq('role', role)
        .order('full_name', { ascending: true });
      
      if (error) {
        console.error('Error fetching users from Supabase:', error);
        return [];
      }
      
      console.log(`Found ${supabaseUsers?.length || 0} users in Supabase with role '${role}'`);
      
      return supabaseUsers || [];
    } catch (error) {
      console.error('Error in getUsersByRole:', error);
      return [];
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
      console.error('Error in createUser:', error);
      throw error;
    }
  }

  async getCollectorByUserId(userId: number) {
    try {
      const { data, error } = await supabase
        .from('collectors')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching collector by user id:', error);
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('Error in getCollectorByUserId:', error);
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
      console.error('Error in createCollector:', error);
      throw error;
    }
  }

  async getAllCollectors() {
    try {
      console.log('Fetching collectors with user and bureau info from Supabase...');
      
      // Get collectors with user and bureau information using separate queries and manual joining
      const { data: collectors, error: collectorsError } = await supabase
        .from('collectors')
        .select('*')
        .order('id', { ascending: true });
      
      if (collectorsError) {
        console.error('Error fetching collectors from Supabase:', collectorsError);
        return [];
      }

      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('id, full_name, username, email');
      
      if (usersError) {
        console.error('Error fetching users from Supabase:', usersError);
        return collectors || [];
      }

      const { data: bureaux, error: bureauxError } = await supabase
        .from('bureaux')
        .select('id, nom, couleur');
      
      if (bureauxError) {
        console.error('Error fetching bureaux from Supabase:', bureauxError);
        return collectors || [];
      }
      
      console.log(`Retrieved ${collectors?.length || 0} collectors, ${users?.length || 0} users, ${bureaux?.length || 0} bureaux from Supabase`);
      
      // Debug: Check if collectors have bureau_id data
      console.log('Sample collectors from Supabase API:', collectors?.slice(0, 3).map(c => ({
        id: c.id,
        user_id: c.user_id,
        bureau_id: c.bureau_id,
        status: c.status
      })));
      
      console.log('Sample users from Supabase API:', users?.slice(0, 3).map(u => ({
        id: u.id,
        full_name: u.full_name,
        username: u.username
      })));
      
      console.log('Sample bureaux from Supabase API:', bureaux?.slice(0, 3).map(b => ({
        id: b.id,
        nom: b.nom,
        couleur: b.couleur
      })));
      
      // Create lookup maps for efficient joining
      const userMap = (users || []).reduce((acc: any, u: any) => ({ ...acc, [u.id]: u }), {});
      const bureauMap = (bureaux || []).reduce((acc: any, b: any) => ({ ...acc, [b.id]: b }), {});
      
      // Combine data with proper joins
      const enrichedCollectors = (collectors || []).map((collector: any) => {
        const userData = userMap[collector.user_id];
        const bureauData = bureauMap[collector.bureau_id];
        
        return {
          ...collector,
          full_name: userData?.full_name || userData?.username || 'Collecteur',
          username: userData?.username,
          email: userData?.email,
          bureau_nom: bureauData?.nom,
          bureau_couleur: bureauData?.couleur
        };
      });
      
      console.log('First 3 enriched collectors:', enrichedCollectors.slice(0, 3).map(c => ({
        id: c.id,
        name: c.full_name,
        bureau_id: c.bureau_id,
        bureau_nom: c.bureau_nom
      })));
      
      return enrichedCollectors;
    } catch (error) {
      console.error('Error in getAllCollectors:', error);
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
        console.error('Error fetching donations:', error);
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error in getDonationsByCollector:', error);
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
      console.error('Error in createDonation:', error);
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
        console.error('Error recording location:', error);
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Error in recordCollectorLocation:', error);
      throw error;
    }
  }

  async updateCollectorWallet(collectorId: number, amount: number) {
    try {
      const { data, error } = await supabase
        .from('collectors')
        .update({ wallet_balance: amount })
        .eq('id', collectorId)
        .select()
        .single();
      
      if (error) {
        console.error('Error updating wallet:', error);
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Error in updateCollectorWallet:', error);
      throw error;
    }
  }

  async recordTransaction(transactionData: any) {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert(transactionData)
        .select()
        .single();
      
      if (error) {
        console.error('Error recording transaction:', error);
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Error in recordTransaction:', error);
      throw error;
    }
  }

  async getAllDonorAddresses(limit: number = 10, offset: number = 0, filters: any = {}) {
    try {
      console.log('=== FETCHING DONOR ADDRESSES FROM SUPABASE ONLY ===');
      
      // Use simple select query without ordering by problematic columns
      let query = supabase
        .from('donor_addresses')
        .select('*')
        .limit(limit);
      
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('Supabase error fetching donor addresses:', error);
        throw error;
      }
      
      console.log(`Successfully fetched ${data?.length || 0} donor addresses from Supabase`);
      return data || [];
    } catch (error) {
      console.error('Error in getAllDonorAddresses:', error);
      throw error;
    }
  }

  async getDonorAddressesCount(filters: any = {}) {
    try {
      let query = supabase
        .from('donor_addresses')
        .select('*', { count: 'exact', head: true });
      
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      
      const { count, error } = await query;
      
      if (error) {
        console.error('Error counting donor addresses:', error);
        return 0;
      }
      
      return count || 0;
    } catch (error) {
      console.error('Error in getDonorAddressesCount:', error);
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
        console.error('Error fetching donor address:', error);
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('Error in getDonorAddressById:', error);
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
      console.error('Error in createDonorAddress:', error);
      throw error;
    }
  }

  async getUnassignedDonorAddresses() {
    try {
      const { data, error } = await supabase
        .from('donor_addresses')
        .select('*')
        .is('assigned_collector_id', null)
        .order('created_at', { ascending: true });
      
      if (error) {
        console.error('Error fetching unassigned addresses:', error);
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error in getUnassignedDonorAddresses:', error);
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
        console.error('Error bulk creating addresses:', error);
        throw error;
      }
      
      return data || [];
    } catch (error) {
      console.error('Error in bulkCreateDonorAddresses:', error);
      throw error;
    }
  }

  async getAllDonations() {
    try {
      const { data, error } = await supabase
        .from('donations')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching all donations:', error);
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error in getAllDonations:', error);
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
        console.error('Error fetching notifications:', error);
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error in getUserNotifications:', error);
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
        console.error('Error counting unread notifications:', error);
        return 0;
      }
      
      return count || 0;
    } catch (error) {
      console.error('Error in getUnreadNotificationsCount:', error);
      return 0;
    }
  }

  async getTotalDonationsToday() {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('donations')
        .select('amount')
        .gte('created_at', `${today}T00:00:00`)
        .lt('created_at', `${today}T23:59:59`);
      
      if (error) {
        console.error('Error fetching today donations:', error);
        return 0;
      }
      
      return data?.reduce((sum, donation) => sum + parseFloat(donation.amount || 0), 0) || 0;
    } catch (error) {
      console.error('Error in getTotalDonationsToday:', error);
      return 0;
    }
  }

  async getTotalDonationsThisWeek() {
    try {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const { data, error } = await supabase
        .from('donations')
        .select('amount')
        .gte('created_at', weekAgo.toISOString());
      
      if (error) {
        console.error('Error fetching week donations:', error);
        return 0;
      }
      
      return data?.reduce((sum, donation) => sum + parseFloat(donation.amount || 0), 0) || 0;
    } catch (error) {
      console.error('Error in getTotalDonationsThisWeek:', error);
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
        console.error('Error counting active agents:', error);
        return 0;
      }
      
      return count || 0;
    } catch (error) {
      console.error('Error in getActiveAgentsCount:', error);
      return 0;
    }
  }

  async getRecentCollectorLocations() {
    try {
      const { data, error } = await supabase
        .from('collector_locations')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) {
        console.error('Error fetching recent locations:', error);
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error in getRecentCollectorLocations:', error);
      return [];
    }
  }

  async getCollectorLocations() {
    try {
      const { data, error } = await supabase
        .from('collectors')
        .select('id, last_location_lat, last_location_lng, last_location_timestamp')
        .not('last_location_lat', 'is', null)
        .not('last_location_lng', 'is', null);
      
      if (error) {
        console.error('Error fetching collector locations:', error);
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error in getCollectorLocations:', error);
      return [];
    }
  }
}

export const storage = new SupabaseDirectStorage();