import { supabase } from '../supabase';

const API_TIMEOUT = 15000;

/**
 * API service layer for Association Khouna Collector mobile app.
 * Uses Supabase as the backend - wraps calls in a consistent interface
 * so services (payments, geolocation) can use api.post/api.get uniformly.
 */
class ApiService {
  constructor() {
    this.baseHeaders = {
      'Content-Type': 'application/json',
    };
  }

  /**
   * POST data to a Supabase table or RPC function.
   * Routes are mapped to Supabase operations:
   *   /payments   -> donations table insert
   *   /tracking   -> collector_locations table insert
   *   /visits     -> donor_addresses table operations
   */
  async post(endpoint, data) {
    try {
      const route = endpoint.replace(/^\//, '');

      if (route === 'payments') {
        return await this._recordPayment(data);
      }

      if (route === 'tracking') {
        return await this._recordTracking(data);
      }

      if (route === 'visits') {
        return await this._createVisit(data);
      }

      // Fallback: try inserting into a table matching the route name
      const { data: result, error } = await supabase
        .from(route)
        .insert(data)
        .select()
        .single();

      if (error) {
        console.error(`API POST /${route} error:`, error.message);
        return { success: false, error: error.message };
      }

      return { success: true, data: result };
    } catch (error) {
      console.error(`API POST ${endpoint} failed:`, error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * GET data from a Supabase table.
   * @param {string} endpoint - e.g. '/visits/123' or '/collectors'
   * @param {boolean} requireAuth - whether auth is required (unused for now, Supabase handles it)
   */
  async get(endpoint, requireAuth = false) {
    try {
      const route = endpoint.replace(/^\//, '');

      // Handle parameterized routes like /visits/123
      const parts = route.split('/');
      const table = parts[0];
      const id = parts[1];

      let query = supabase.from(table).select('*');

      if (id) {
        query = query.eq('id', id).single();
      }

      const { data, error } = await query;

      if (error) {
        console.error(`API GET /${route} error:`, error.message);
        return { success: false, error: error.message };
      }

      return { success: true, data };
    } catch (error) {
      console.error(`API GET ${endpoint} failed:`, error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * PATCH/UPDATE data in a Supabase table.
   */
  async patch(endpoint, data) {
    try {
      const route = endpoint.replace(/^\//, '');
      const parts = route.split('/');
      const table = parts[0];
      const id = parts[1];

      if (!id) {
        return { success: false, error: 'No ID provided for update' };
      }

      const { data: result, error } = await supabase
        .from(table)
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error(`API PATCH /${route} error:`, error.message);
        return { success: false, error: error.message };
      }

      return { success: true, data: result };
    } catch (error) {
      console.error(`API PATCH ${endpoint} failed:`, error.message);
      return { success: false, error: error.message };
    }
  }

  // --- Internal helpers ---

  async _recordPayment(data) {
    const donationData = {
      collector_id: data.collectorId || data.collector_id,
      amount: data.amount,
      payment_method: data.method || 'card',
      status: data.method === 'cash' ? 'Espèces' : 'completed',
      transaction_id: data.transactionId || null,
      visit_id: data.visitId || null,
      created_at: new Date().toISOString(),
    };

    const { data: result, error } = await supabase
      .from('donations')
      .insert(donationData)
      .select()
      .single();

    if (error) {
      console.error('Payment recording error:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data: result };
  }

  async _recordTracking(data) {
    const locationData = {
      user_id: data.userId,
      mission_id: data.missionId || null,
      latitude: data.location?.latitude,
      longitude: data.location?.longitude,
      recorded_at: data.timestamp || new Date().toISOString(),
    };

    const { data: result, error } = await supabase
      .from('collector_locations')
      .insert(locationData)
      .select()
      .single();

    if (error) {
      console.error('Tracking recording error:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data: result };
  }

  async _createVisit(data) {
    const { data: result, error } = await supabase
      .from('donor_addresses')
      .insert(data)
      .select()
      .single();

    if (error) {
      console.error('Visit creation error:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data: result };
  }
}

export const api = new ApiService();
