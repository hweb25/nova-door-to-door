import { db } from "@db";
import session from "express-session";
import { 
  users, 
  collectors, 
  donations, 
  donorAddresses, 
  collectorLocations, 
  notifications 
} from "@shared/schema";
import { eq, desc, gte, lte, count, and } from "drizzle-orm";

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

class LocalStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    // Use the built-in memory store from express-session
    this.sessionStore = new (session as any).MemoryStore();
  }

  async getUserByUsername(username: string) {
    try {
      const user = await db.query.users.findFirst({
        where: eq(users.username, username)
      });
      return user;
    } catch (error) {
      console.error('Error fetching user by username:', error);
      return null;
    }
  }

  async getUserByEmail(email: string) {
    try {
      const user = await db.query.users.findFirst({
        where: eq(users.email, email)
      });
      return user;
    } catch (error) {
      console.error('Error fetching user by email:', error);
      return null;
    }
  }

  async getUserById(id: number) {
    try {
      const user = await db.query.users.findFirst({
        where: eq(users.id, id)
      });
      return user;
    } catch (error) {
      console.error('Error fetching user by ID:', error);
      return null;
    }
  }

  async createUser(userData: any) {
    try {
      const [newUser] = await db.insert(users).values(userData).returning();
      return newUser;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async getCollectorByUserId(userId: number) {
    try {
      const collector = await db.query.collectors.findFirst({
        where: eq(collectors.userId, userId),
        with: {
          user: true
        }
      });
      return collector;
    } catch (error) {
      console.error('Error fetching collector by user ID:', error);
      return null;
    }
  }

  async createCollector(collectorData: any) {
    try {
      const [newCollector] = await db.insert(collectors).values(collectorData).returning();
      return newCollector;
    } catch (error) {
      console.error('Error creating collector:', error);
      throw error;
    }
  }

  async getAllCollectors() {
    try {
      const result = await db.query.collectors.findMany({
        with: {
          user: true
        },
        orderBy: desc(collectors.createdAt)
      });
      return result;
    } catch (error) {
      console.error('Error fetching collectors:', error);
      return [];
    }
  }

  async getDonationsByCollector(collectorId: number) {
    try {
      const result = await db.query.donations.findMany({
        where: eq(donations.collectorId, collectorId),
        orderBy: desc(donations.createdAt)
      });
      return result;
    } catch (error) {
      console.error('Error fetching donations by collector:', error);
      return [];
    }
  }

  async createDonation(donationData: any) {
    try {
      const [newDonation] = await db.insert(donations).values(donationData).returning();
      return newDonation;
    } catch (error) {
      console.error('Error creating donation:', error);
      throw error;
    }
  }

  async recordCollectorLocation(locationData: any) {
    try {
      const [newLocation] = await db.insert(collectorLocations).values(locationData).returning();
      return newLocation;
    } catch (error) {
      console.error('Error recording collector location:', error);
      throw error;
    }
  }

  async updateCollectorWallet(collectorId: number, amount: number) {
    try {
      await db.update(collectors)
        .set({ walletBalance: amount.toString() })
        .where(eq(collectors.id, collectorId));
      return { success: true };
    } catch (error) {
      console.error('Error updating collector wallet:', error);
      throw error;
    }
  }

  async recordTransaction(transactionData: any) {
    // Implementation for transaction recording if needed
    return { success: true };
  }

  async getAllDonorAddresses(limit: number = 10, offset: number = 0, filters: any = {}) {
    try {
      const result = await db.query.donorAddresses.findMany({
        limit,
        offset,
        orderBy: desc(donorAddresses.createdAt)
      });
      return result;
    } catch (error) {
      console.error('Error fetching donor addresses:', error);
      return [];
    }
  }

  async getDonorAddressesCount(filters: any = {}) {
    try {
      const [result] = await db.select({ count: count() }).from(donorAddresses);
      return result.count;
    } catch (error) {
      console.error('Error getting donor addresses count:', error);
      return 0;
    }
  }

  async getDonorAddressById(id: number) {
    try {
      const address = await db.query.donorAddresses.findFirst({
        where: eq(donorAddresses.id, id)
      });
      return address;
    } catch (error) {
      console.error('Error fetching donor address by ID:', error);
      return null;
    }
  }

  async createDonorAddress(addressData: any) {
    try {
      const [newAddress] = await db.insert(donorAddresses).values(addressData).returning();
      return newAddress;
    } catch (error) {
      console.error('Error creating donor address:', error);
      throw error;
    }
  }

  async getUnassignedDonorAddresses() {
    try {
      const result = await db.query.donorAddresses.findMany({
        orderBy: desc(donorAddresses.createdAt)
      });
      return result.filter(addr => !addr.assignedCollectorId);
    } catch (error) {
      console.error('Error fetching unassigned donor addresses:', error);
      return [];
    }
  }

  async bulkCreateDonorAddresses(addresses: any[]) {
    try {
      const result = await db.insert(donorAddresses).values(addresses).returning();
      return result;
    } catch (error) {
      console.error('Error bulk creating donor addresses:', error);
      throw error;
    }
  }

  async getAllDonations() {
    try {
      const result = await db.query.donations.findMany({
        orderBy: desc(donations.createdAt),
        with: {
          collector: {
            with: {
              user: true
            }
          }
        }
      });
      return result;
    } catch (error) {
      console.error('Error fetching donations:', error);
      return [];
    }
  }

  async getUserNotifications(userId: number) {
    try {
      const result = await db.query.notifications.findMany({
        where: eq(notifications.userId, userId),
        orderBy: desc(notifications.createdAt)
      });
      return result;
    } catch (error) {
      console.error('Error fetching user notifications:', error);
      return [];
    }
  }

  async getUnreadNotificationsCount(userId: number) {
    try {
      const [result] = await db.select({ count: count() })
        .from(notifications)
        .where(and(
          eq(notifications.userId, userId),
          eq(notifications.read, false)
        ));
      return result.count;
    } catch (error) {
      console.error('Error getting unread notifications count:', error);
      return 0;
    }
  }

  async getTotalDonationsToday() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const [result] = await db.select({ count: count() })
        .from(donations)
        .where(gte(donations.createdAt, today));
      
      return result.count;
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
      
      const [result] = await db.select({ count: count() })
        .from(donations)
        .where(gte(donations.createdAt, startOfWeek));
      
      return result.count;
    } catch (error) {
      console.error('Error getting total donations this week:', error);
      return 0;
    }
  }

  async getActiveAgentsCount() {
    try {
      const [result] = await db.select({ count: count() })
        .from(collectors)
        .where(eq(collectors.status, 'active'));
      
      return result.count;
    } catch (error) {
      console.error('Error getting active agents count:', error);
      return 0;
    }
  }

  async getRecentCollectorLocations() {
    try {
      const result = await db.query.collectorLocations.findMany({
        orderBy: desc(collectorLocations.timestamp),
        limit: 50,
        with: {
          collector: {
            with: {
              user: true
            }
          }
        }
      });
      return result;
    } catch (error) {
      console.error('Error fetching recent collector locations:', error);
      return [];
    }
  }

  async getCollectorLocations() {
    try {
      const result = await db.query.collectorLocations.findMany({
        orderBy: desc(collectorLocations.timestamp),
        with: {
          collector: {
            with: {
              user: true
            }
          }
        }
      });
      return result;
    } catch (error) {
      console.error('Error getting collector locations:', error);
      return [];
    }
  }
}

export const storage = new LocalStorage();