/**
 * Mobile App API Service
 * 
 * This service handles all API interactions for the mobile companion app.
 * Note: In a real mobile app, these would be implemented in the native app
 * codebase, but we're simulating them here for demonstration purposes.
 */

import { apiRequest } from "@/lib/queryClient";
import { AxiosError, AxiosResponse } from "axios";

export interface MobileAppApiConfig {
  baseUrl: string;
  apiVersion: string;
}

export interface DonationRequest {
  donorName: string;
  amount: string;
  donorAddress?: string;
  donorEmail?: string;
  donorPhone?: string;
  paymentMethod: string;
  notes?: string;
  latitude?: number;
  longitude?: number;
  recordingUrl?: string;
}

export interface CollectorLocation {
  id: number;
  latitude: number;
  longitude: number;
  status: string;
  timestamp: string;
  collectorId: number;
}

export interface CollectorRoute {
  id: number;
  name: string;
  locations: {
    address: string;
    latitude: number;
    longitude: number;
    donorName: string;
    distance: string;
    isDonor: boolean;
  }[];
}

export interface TrainingModule {
  id: number;
  title: string;
  description: string;
  progress: number;
  isCompleted: boolean;
  totalSteps: number;
  currentStep: number;
}

class MobileAppApiService {
  private _config: MobileAppApiConfig = {
    baseUrl: "/api",
    apiVersion: "v1"
  };

  /**
   * Submit a donation collected by a field agent
   */
  async submitDonation(collectorId: number, donation: DonationRequest): Promise<{ success: boolean; message: string }> {
    try {
      await apiRequest<any>({
        url: `${this._config.baseUrl}/donations`,
        method: "POST",
        data: {
          ...donation,
          collectorId,
          status: "completed"
        }
      });

      return {
        success: true,
        message: "Donation recorded successfully"
      };
    } catch (error: unknown) {
      console.error("Error submitting donation:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to record donation";
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Get today's donations for a collector
   */
  async getTodayDonations(collectorId: number): Promise<any[]> {
    try {
      const today = new Date().toISOString().split("T")[0];
      const response = await apiRequest<any[]>({
        url: `${this._config.baseUrl}/donations?collectorId=${collectorId}&date=${today}`,
        method: "GET"
      });

      return response || [];
    } catch (error: unknown) {
      console.error("Error fetching today's donations:", error);
      return [];
    }
  }

  /**
   * Update collector's current location
   */
  async updateLocation(collectorId: number, latitude: number, longitude: number, status = "active"): Promise<boolean> {
    try {
      await apiRequest<any>({
        url: `${this._config.baseUrl}/collector-locations`,
        method: "POST",
        data: {
          collectorId,
          latitude: latitude.toString(),
          longitude: longitude.toString(),
          status,
          timestamp: new Date().toISOString()
        }
      });

      return true;
    } catch (error: unknown) {
      console.error("Error updating location:", error);
      return false;
    }
  }

  /**
   * Get optimized route for collector
   */
  async getOptimizedRoute(collectorId: number): Promise<CollectorRoute | null> {
    try {
      const response = await apiRequest<CollectorRoute>({
        url: `${this._config.baseUrl}/collectors/${collectorId}/route`,
        method: "GET"
      });

      return response;
    } catch (error: unknown) {
      console.error("Error fetching optimized route:", error);
      return null;
    }
  }

  /**
   * Upload donation conversation recording
   */
  async uploadRecording(donationId: number, recordingBlob: Blob): Promise<{ success: boolean; url?: string }> {
    try {
      // In a real app, this would be a multipart/form-data request to upload the audio file
      const formData = new FormData();
      formData.append("recording", recordingBlob, `donation_${donationId}_${Date.now()}.wav`);

      const response = await apiRequest<{url: string}>({
        url: `${this._config.baseUrl}/donations/${donationId}/recording`,
        method: "POST",
        data: formData,
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      return {
        success: true,
        url: response?.url
      };
    } catch (error: unknown) {
      console.error("Error uploading recording:", error);
      return {
        success: false
      };
    }
  }

  /**
   * Get training modules for a collector
   */
  async getTrainingModules(collectorId: number): Promise<TrainingModule[]> {
    try {
      const response = await apiRequest<TrainingModule[]>({
        url: `${this._config.baseUrl}/collectors/${collectorId}/training-modules`,
        method: "GET"
      });

      return response || [];
    } catch (error: unknown) {
      console.error("Error fetching training modules:", error);
      return [];
    }
  }

  /**
   * Update training module progress
   */
  async updateTrainingProgress(
    collectorId: number,
    moduleId: number,
    progress: number,
    completed: boolean
  ): Promise<boolean> {
    try {
      await apiRequest({
        url: `${this._config.baseUrl}/training-progress`,
        method: "POST",
        data: {
          collectorId,
          trainingId: moduleId,
          percentComplete: progress,
          certified: completed
        }
      });

      return true;
    } catch (error) {
      console.error("Error updating training progress:", error);
      return false;
    }
  }

  /**
   * Get nearby donor locations
   */
  async getNearbyDonors(latitude: number, longitude: number, radius = 5): Promise<any[]> {
    try {
      const response = await apiRequest({
        url: `${this._config.baseUrl}/donors/nearby?lat=${latitude}&lng=${longitude}&radius=${radius}`,
        method: "GET"
      });

      return response;
    } catch (error) {
      console.error("Error fetching nearby donors:", error);
      return [];
    }
  }

  /**
   * Sync offline donations
   */
  async syncOfflineDonations(collectorId: number, offlineDonations: DonationRequest[]): Promise<{
    success: boolean;
    synced: number;
    failed: number;
  }> {
    try {
      const response = await apiRequest({
        url: `${this._config.baseUrl}/donations/sync`,
        method: "POST",
        data: {
          collectorId,
          donations: offlineDonations
        }
      });

      return {
        success: true,
        synced: response.synced || 0,
        failed: response.failed || 0
      };
    } catch (error) {
      console.error("Error syncing offline donations:", error);
      return {
        success: false,
        synced: 0,
        failed: offlineDonations.length
      };
    }
  }

  /**
   * Generate receipt for donation
   */
  async generateReceipt(donationId: number): Promise<{ success: boolean; receiptUrl?: string }> {
    try {
      const response = await apiRequest({
        url: `${this._config.baseUrl}/donations/${donationId}/receipt`,
        method: "POST"
      });

      return {
        success: true,
        receiptUrl: response.receiptUrl
      };
    } catch (error) {
      console.error("Error generating receipt:", error);
      return {
        success: false
      };
    }
  }

  /**
   * Send receipt via email
   */
  async emailReceipt(donationId: number, email: string): Promise<boolean> {
    try {
      await apiRequest({
        url: `${this._config.baseUrl}/donations/${donationId}/email-receipt`,
        method: "POST",
        data: {
          email
        }
      });

      return true;
    } catch (error) {
      console.error("Error emailing receipt:", error);
      return false;
    }
  }
}

// Export a singleton instance
export const mobileAppApi = new MobileAppApiService();