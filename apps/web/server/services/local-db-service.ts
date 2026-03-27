import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

// Créer un pool de connexions à la base de données locale
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

export class LocalDBService {
  // Méthodes pour les utilisateurs
  static async getUserByUsername(username: string) {
    try {
      const result = await pool.query(
        'SELECT * FROM users WHERE username = $1',
        [username]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Erreur getUserByUsername:', error);
      return null;
    }
  }

  static async getUserByEmail(email: string) {
    try {
      const result = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Erreur getUserByEmail:', error);
      return null;
    }
  }

  static async getUserById(id: number) {
    try {
      const result = await pool.query(
        'SELECT * FROM users WHERE id = $1',
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Erreur getUserById:', error);
      return null;
    }
  }

  static async createUser(userData: any) {
    try {
      const result = await pool.query(
        'INSERT INTO users (username, email, password, full_name, role) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [userData.username, userData.email, userData.password, userData.fullName, userData.role || 'user']
      );
      return result.rows[0];
    } catch (error) {
      console.error('Erreur createUser:', error);
      throw error;
    }
  }

  // Méthodes pour les collecteurs
  static async getCollectorByUserId(userId: number) {
    try {
      const result = await pool.query(
        'SELECT * FROM collectors WHERE user_id = $1',
        [userId]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Erreur getCollectorByUserId:', error);
      return null;
    }
  }

  static async createCollector(collectorData: any) {
    try {
      const result = await pool.query(
        'INSERT INTO collectors (user_id, first_name, last_name, phone) VALUES ($1, $2, $3, $4) RETURNING *',
        [collectorData.userId, collectorData.firstName, collectorData.lastName, collectorData.phone]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Erreur createCollector:', error);
      throw error;
    }
  }

  static async getAllCollectors() {
    try {
      const result = await pool.query('SELECT * FROM collectors ORDER BY created_at DESC');
      return result.rows;
    } catch (error) {
      console.error('Erreur getAllCollectors:', error);
      return [];
    }
  }

  // Méthodes pour les donations
  static async getDonationsByCollector(collectorId: number) {
    try {
      const result = await pool.query(
        'SELECT * FROM donations WHERE collector_id = $1 ORDER BY created_at DESC',
        [collectorId]
      );
      return result.rows;
    } catch (error) {
      console.error('Erreur getDonationsByCollector:', error);
      return [];
    }
  }

  static async createDonation(donationData: any) {
    try {
      const result = await pool.query(
        'INSERT INTO donations (collector_id, amount, donor_name, location) VALUES ($1, $2, $3, $4) RETURNING *',
        [donationData.collectorId, donationData.amount, donationData.donorName, donationData.location]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Erreur createDonation:', error);
      throw error;
    }
  }

  static async getAllDonations() {
    try {
      const result = await pool.query('SELECT * FROM donations ORDER BY created_at DESC');
      return result.rows;
    } catch (error) {
      console.error('Erreur getAllDonations:', error);
      return [];
    }
  }

  // Méthodes pour les adresses de donateurs
  static async getAllDonorAddresses(limit: number = 10, offset: number = 0, filters: any = {}) {
    try {
      let query = 'SELECT * FROM donor_addresses';
      let queryParams: any[] = [];
      let whereConditions: string[] = [];

      if (filters.city) {
        whereConditions.push(`city ILIKE $${queryParams.length + 1}`);
        queryParams.push(`%${filters.city}%`);
      }

      if (whereConditions.length > 0) {
        query += ` WHERE ${whereConditions.join(' AND ')}`;
      }

      query += ` ORDER BY created_at DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
      queryParams.push(limit, offset);

      const result = await pool.query(query, queryParams);
      return result.rows;
    } catch (error) {
      console.error('Erreur getAllDonorAddresses:', error);
      return [];
    }
  }

  static async getDonorAddressesCount(filters: any = {}) {
    try {
      let query = 'SELECT COUNT(*) FROM donor_addresses';
      let queryParams: any[] = [];
      let whereConditions: string[] = [];

      if (filters.city) {
        whereConditions.push(`city ILIKE $${queryParams.length + 1}`);
        queryParams.push(`%${filters.city}%`);
      }

      if (whereConditions.length > 0) {
        query += ` WHERE ${whereConditions.join(' AND ')}`;
      }

      const result = await pool.query(query, queryParams);
      return parseInt(result.rows[0].count);
    } catch (error) {
      console.error('Erreur getDonorAddressesCount:', error);
      return 0;
    }
  }

  static async createDonorAddress(addressData: any) {
    try {
      const result = await pool.query(
        'INSERT INTO donor_addresses (street, city, postal_code, province) VALUES ($1, $2, $3, $4) RETURNING *',
        [addressData.street, addressData.city, addressData.postalCode, addressData.province]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Erreur createDonorAddress:', error);
      throw error;
    }
  }

  // Méthodes pour les locations des collecteurs
  static async recordCollectorLocation(locationData: any) {
    try {
      const result = await pool.query(
        'INSERT INTO collector_locations (collector_id, latitude, longitude, timestamp) VALUES ($1, $2, $3, $4) RETURNING *',
        [locationData.collectorId, locationData.latitude, locationData.longitude, locationData.timestamp || new Date()]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Erreur recordCollectorLocation:', error);
      throw error;
    }
  }

  static async getCollectorLocations() {
    try {
      const result = await pool.query('SELECT * FROM collector_locations ORDER BY timestamp DESC');
      return result.rows;
    } catch (error) {
      console.error('Erreur getCollectorLocations:', error);
      return [];
    }
  }

  // Méthodes utilitaires pour les stats
  static async getTotalDonationsToday() {
    try {
      const result = await pool.query(
        'SELECT COALESCE(SUM(amount), 0) as total FROM donations WHERE DATE(created_at) = CURRENT_DATE'
      );
      return parseFloat(result.rows[0].total);
    } catch (error) {
      console.error('Erreur getTotalDonationsToday:', error);
      return 0;
    }
  }

  static async getTotalDonationsThisWeek() {
    try {
      const result = await pool.query(
        'SELECT COALESCE(SUM(amount), 0) as total FROM donations WHERE created_at >= date_trunc(\'week\', CURRENT_DATE)'
      );
      return parseFloat(result.rows[0].total);
    } catch (error) {
      console.error('Erreur getTotalDonationsThisWeek:', error);
      return 0;
    }
  }

  static async getActiveAgentsCount() {
    try {
      const result = await pool.query('SELECT COUNT(*) as count FROM collectors WHERE status = \'active\'');
      return parseInt(result.rows[0].count);
    } catch (error) {
      console.error('Erreur getActiveAgentsCount:', error);
      return 0;
    }
  }
}