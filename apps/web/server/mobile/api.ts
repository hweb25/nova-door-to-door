import { Router } from 'express';
import { db } from '../../db';
import { and, eq, desc } from 'drizzle-orm';
import { collectors, donations, collectorLocations, collectorPayments, donationRecordings, users } from '../../shared/schema';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { openaiService } from '../services/openai-service';

// Set up multer storage for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/recordings');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const filename = `${uuidv4()}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, filename);
  }
});

const upload = multer({ storage });

export const mobileRouter = Router();

/**
 * Mobile API Authentication endpoint
 * Authenticates mobile app users (collectors)
 */
mobileRouter.post('/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // In a production app, we would validate the password securely
    // For demo purposes, we're just checking if the user exists
    const collector = await db.query.collectors.findFirst({
      where: and(
        eq(collectors.username, username),
      ),
      with: {
        user: true
      }
    });
    
    if (!collector) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Return a successful login with collector data
    const { user, ...collectorData } = collector;
    return res.status(200).json({
      collector: {
        ...collectorData,
        name: user?.name || 'Unknown',
        email: user?.email || '',
      },
      token: 'mobile-auth-' + uuidv4() // Mock token for authentication
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Authentication failed' });
  }
});

/**
 * Mobile API - Get collector profile
 */
mobileRouter.get('/profile', async (req, res) => {
  try {
    // In a production app, we would get the collector ID from the JWT token
    // For demo purposes, use a query parameter
    const collectorId = parseInt(req.query.collectorId as string);
    
    if (!collectorId) {
      return res.status(400).json({ error: 'Collector ID is required' });
    }
    
    const collector = await db.query.collectors.findFirst({
      where: eq(collectors.id, collectorId),
      with: {
        user: true,
        donations: {
          limit: 10,
          orderBy: [desc(donations.createdAt)]
        },
        locations: {
          limit: 5,
          orderBy: [desc(collectorLocations.timestamp)]
        },
        payments: {
          limit: 5,
          orderBy: [desc(collectorPayments.date)]
        }
      }
    });
    
    if (!collector) {
      return res.status(404).json({ error: 'Collector not found' });
    }
    
    // Calculate statistics
    const stats = {
      totalDonations: collector.donations.length,
      totalAmount: collector.donations.reduce((sum, donation) => {
        const amount = parseFloat(donation.amount);
        return sum + (isNaN(amount) ? 0 : amount);
      }, 0).toFixed(2),
      lastPayment: collector.payments.length > 0 ? collector.payments[0] : null,
      lastLocation: collector.locations.length > 0 ? collector.locations[0] : null
    };
    
    // Format the response
    const { user, donations, locations, payments, ...collectorData } = collector;
    
    return res.status(200).json({
      collector: {
        ...collectorData,
        name: user?.name || 'Unknown',
        email: user?.email || '',
      },
      stats,
      recentDonations: donations.map(d => ({
        id: d.id,
        amount: d.amount,
        donorName: d.donorName,
        status: d.status,
        date: d.createdAt
      }))
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

/**
 * Mobile API - Update collector location
 */
mobileRouter.post('/location', async (req, res) => {
  try {
    const { collectorId, latitude, longitude, accuracy } = req.body;
    
    if (!collectorId || !latitude || !longitude) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Insert new location record
    const location = await db.insert(collectorLocations).values({
      collectorId,
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      accuracy: accuracy?.toString() || null,
      timestamp: new Date()
    }).returning();
    
    // Update collector's last known location
    await db.update(collectors)
      .set({ 
        lastLatitude: latitude.toString(),
        lastLongitude: longitude.toString(),
        lastSeen: new Date()
      })
      .where(eq(collectors.id, collectorId));
    
    return res.status(201).json({ success: true, location: location[0] });
  } catch (error) {
    console.error('Location update error:', error);
    return res.status(500).json({ error: 'Failed to update location' });
  }
});

/**
 * Mobile API - Record donation
 */
mobileRouter.post('/donations', async (req, res) => {
  try {
    const {
      collectorId,
      donorName,
      amount,
      paymentMethod,
      donorEmail,
      donorPhone,
      donorAddress,
      latitude,
      longitude,
      notes
    } = req.body;
    
    if (!collectorId || !donorName || !amount || !paymentMethod) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Create new donation
    const donation = await db.insert(donations).values({
      collectorId,
      donorName,
      amount: amount.toString(),
      paymentMethod,
      donorEmail: donorEmail || null,
      donorPhone: donorPhone || null,
      donorAddress: donorAddress || null,
      locationLat: latitude?.toString() || null,
      locationLng: longitude?.toString() || null,
      notes: notes || null,
      status: 'completed',
      createdAt: new Date()
    }).returning();
    
    return res.status(201).json({ success: true, donation: donation[0] });
  } catch (error) {
    console.error('Donation creation error:', error);
    return res.status(500).json({ error: 'Failed to record donation' });
  }
});

/**
 * Mobile API - Get collector's assigned route/area
 */
mobileRouter.get('/route', async (req, res) => {
  try {
    const collectorId = parseInt(req.query.collectorId as string);
    
    if (!collectorId) {
      return res.status(400).json({ error: 'Collector ID is required' });
    }
    
    // For now, return a sample route focusing on Quebec
    // In production, this would come from a routes table
    return res.status(200).json({
      id: 1,
      name: 'Montreal Downtown Route',
      description: 'Major business and shopping districts in downtown Montreal',
      waypoints: [
        { id: 1, name: 'Place Ville Marie', latitude: 45.5014, longitude: -73.5697, type: 'checkpoint' },
        { id: 2, name: 'McGill University', latitude: 45.5047, longitude: -73.5772, type: 'donor' },
        { id: 3, name: 'Square Victoria', latitude: 45.5020, longitude: -73.5623, type: 'checkpoint' },
        { id: 4, name: 'Place des Arts', latitude: 45.5081, longitude: -73.5689, type: 'donor' },
      ],
      assignedDate: new Date().toISOString(),
      status: 'active'
    });
  } catch (error) {
    console.error('Route fetch error:', error);
    return res.status(500).json({ error: 'Failed to fetch route' });
  }
});

/**
 * Mobile API - Upload donation conversation recording
 */
mobileRouter.post('/recordings/:donationId', upload.single('recording'), async (req, res) => {
  try {
    const donationId = parseInt(req.params.donationId);
    const file = req.file;
    
    if (!donationId || !file) {
      return res.status(400).json({ error: 'Missing donation ID or recording file' });
    }
    
    // Get the donation
    const donationRecord = await db.query.donations.findFirst({
      where: eq(donations.id, donationId)
    });
    
    if (!donationRecord) {
      return res.status(404).json({ error: 'Donation not found' });
    }
    
    // Save recording metadata to database
    const recording = await db.insert(donationRecordings).values({
      donationId,
      filePath: file.path,
      duration: 0, // This would be calculated from the actual audio file
      createdAt: new Date()
    }).returning();
    
    // If we have OpenAI integration, start analyzing in the background
    let analyzingInBackground = false;
    if (process.env.OPENAI_API_KEY) {
      analyzingInBackground = true;
      // This would be a non-blocking call
      openaiService.analyzeDonorConversation(file.path, donationId)
        .catch(err => console.error('Error analyzing conversation:', err));
    }
    
    return res.status(201).json({ 
      success: true, 
      recording: {
        id: recording[0].id,
        filename: file.filename,
        size: file.size,
        analyzing: analyzingInBackground
      }
    });
  } catch (error) {
    console.error('Recording upload error:', error);
    return res.status(500).json({ error: 'Failed to upload recording' });
  }
});

/**
 * Mobile API - Sync offline donations
 */
mobileRouter.post('/sync', async (req, res) => {
  try {
    const { donations: offlineDonations, locations } = req.body;
    
    if (!offlineDonations || !Array.isArray(offlineDonations)) {
      return res.status(400).json({ error: 'Invalid donations data' });
    }
    
    const results = {
      synced: [],
      failed: []
    };
    
    // Process donations
    for (const donation of offlineDonations) {
      try {
        const { localId, ...donationData } = donation;
        
        // Ensure required fields are present
        if (!donationData.collectorId || !donationData.donorName || !donationData.amount || !donationData.paymentMethod) {
          results.failed.push({ localId, error: 'Missing required fields' });
          continue;
        }
        
        // Create donation
        const newDonation = await db.insert(donations).values({
          ...donationData,
          amount: donationData.amount.toString(),
          status: 'completed',
          createdAt: new Date(donationData.timestamp || Date.now())
        }).returning();
        
        results.synced.push({ 
          localId, 
          serverId: newDonation[0].id,
          status: 'synced'
        });
      } catch (error) {
        console.error('Donation sync error:', error);
        results.failed.push({ 
          localId: donation.localId, 
          error: 'Database error'
        });
      }
    }
    
    // Process locations if provided
    if (locations && Array.isArray(locations)) {
      for (const location of locations) {
        try {
          await db.insert(collectorLocations).values({
            collectorId: location.collectorId,
            latitude: location.latitude.toString(),
            longitude: location.longitude.toString(),
            accuracy: location.accuracy?.toString() || null,
            timestamp: new Date(location.timestamp || Date.now())
          });
        } catch (error) {
          console.error('Location sync error:', error);
          // We don't fail the entire request for location errors
        }
      }
    }
    
    return res.status(200).json(results);
  } catch (error) {
    console.error('Sync error:', error);
    return res.status(500).json({ error: 'Sync failed' });
  }
});

/**
 * Mobile API - Get training materials for collector
 */
mobileRouter.get('/training', async (req, res) => {
  try {
    const collectorId = parseInt(req.query.collectorId as string);
    
    if (!collectorId) {
      return res.status(400).json({ error: 'Collector ID is required' });
    }
    
    // In production, we would fetch actual training materials
    // For now, return sample training data
    return res.status(200).json({
      trainings: [
        {
          id: 1,
          title: "Donation Collection Best Practices",
          description: "Learn the most effective ways to approach potential donors and collect donations.",
          modules: [
            { id: 1, title: "Introduction to Donor Engagement", completed: true },
            { id: 2, title: "Effective Communication Techniques", completed: true },
            { id: 3, title: "Handling Objections", completed: false },
            { id: 4, title: "Payment Processing", completed: false }
          ],
          progress: 50
        },
        {
          id: 2,
          title: "Mobile App Training",
          description: "How to use the Association Khouna mobile app effectively in the field.",
          modules: [
            { id: 5, title: "App Navigation & Features", completed: true },
            { id: 6, title: "Recording Donations", completed: true },
            { id: 7, title: "Managing Offline Mode", completed: true },
            { id: 8, title: "Troubleshooting", completed: true }
          ],
          progress: 100
        }
      ]
    });
  } catch (error) {
    console.error('Training fetch error:', error);
    return res.status(500).json({ error: 'Failed to fetch training materials' });
  }
});

/**
 * Mobile API - Get announcements for collectors
 */
mobileRouter.get('/announcements', async (req, res) => {
  try {
    // In production, we would fetch actual announcements from a database
    // For now, return sample announcement data
    return res.status(200).json({
      announcements: [
        {
          id: 1,
          title: "New Donation Goal for May",
          content: "We're setting a target of $50,000 in donations for May. Special incentives for top collectors!",
          date: "2025-05-01T10:00:00Z",
          priority: "high"
        },
        {
          id: 2,
          title: "App Update Available",
          content: "Version 2.1 of the Association Khouna Collector app is now available with improved offline capabilities.",
          date: "2025-04-28T15:30:00Z",
          priority: "medium"
        },
        {
          id: 3,
          title: "New Training Module",
          content: "A new training module on 'Advanced Donor Engagement' is now available in your training section.",
          date: "2025-04-25T09:15:00Z",
          priority: "low"
        }
      ]
    });
  } catch (error) {
    console.error('Announcements fetch error:', error);
    return res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});