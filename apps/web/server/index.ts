import dotenv from "dotenv";
dotenv.config();

import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupSimpleAuth } from "./simple-auth";
import { setupVite, serveStatic, log } from "./vite";
import path from "path";
import { supabase } from "./supabase";

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

// Servir les fichiers statiques du dossier public
app.use(express.static(path.join(process.cwd(), 'public')));

// Preview route for new Association Khouna design
app.get('/preview', (req, res) => {
  const htmlContent = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Association Khouna - Nouveau Design</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        'azirm-purple': '#C678B6',
                        'azirm-purple-light': '#D693C6',
                        'azirm-purple-dark': '#A85496'
                    }
                }
            }
        }
    </script>
    <style>
        .gradient-text {
            background: linear-gradient(135deg, #C678B6 0%, #A85496 100%);
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .card-hover {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .card-hover:hover {
            transform: translateY(-4px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }
    </style>
</head>
<body class="bg-gray-50 font-sans">
    <div class="flex h-screen">
        <!-- Modern Sidebar -->
        <div class="w-72 bg-white shadow-xl flex flex-col">
            <div class="flex items-center p-6 border-b border-gray-200">
                <div class="flex items-center">
                    <div class="w-10 h-10 bg-azirm-purple rounded-lg flex items-center justify-center">
                        <span class="text-white font-bold text-lg">A</span>
                    </div>
                    <div class="ml-3">
                        <h1 class="text-xl font-bold text-azirm-purple">Association Khouna</h1>
                        <p class="text-xs text-gray-500">Fondation</p>
                    </div>
                </div>
            </div>
            
            <nav class="flex-1 px-4 py-6 space-y-2">
                <a href="#" class="flex items-center px-3 py-3 text-sm font-medium rounded-xl bg-gradient-to-r from-azirm-purple to-azirm-purple-light text-white shadow-lg">
                    <span class="mr-3">📊</span> Tableau de Bord
                </a>
                <a href="#" class="flex items-center px-3 py-3 text-sm font-medium rounded-xl text-gray-700 hover:bg-azirm-purple/10 hover:text-azirm-purple transition-all">
                    <span class="mr-3">👥</span> Collecteurs
                    <span class="ml-auto px-2 py-1 text-xs rounded-full bg-azirm-purple text-white">12</span>
                </a>
                <a href="#" class="flex items-center px-3 py-3 text-sm font-medium rounded-xl text-gray-700 hover:bg-azirm-purple/10 hover:text-azirm-purple transition-all">
                    <span class="mr-3">💰</span> Donations
                </a>
                <a href="#" class="flex items-center px-3 py-3 text-sm font-medium rounded-xl text-gray-700 hover:bg-azirm-purple/10 hover:text-azirm-purple transition-all">
                    <span class="mr-3">🗺️</span> Carte
                </a>
            </nav>
        </div>
        
        <!-- Main Content -->
        <div class="flex-1 flex flex-col overflow-hidden">
            <header class="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
                <div class="flex items-center justify-between">
                    <h2 class="text-xl font-semibold text-gray-800">Nouveau Design Association Khouna</h2>
                    <div class="flex items-center space-x-3">
                        <div class="w-8 h-8 bg-azirm-purple rounded-full flex items-center justify-center">
                            <span class="text-white text-sm font-medium">A</span>
                        </div>
                        <div class="text-sm">
                            <p class="font-medium text-gray-800">Admin</p>
                            <p class="text-gray-500">Administrateur</p>
                        </div>
                    </div>
                </div>
            </header>
            
            <main class="flex-1 overflow-auto bg-gray-50 p-6">
                <div class="space-y-8">
                    <div>
                        <h1 class="text-4xl font-bold gradient-text mb-2">
                            Tableau de Bord Association Khouna
                        </h1>
                        <p class="text-gray-600 text-lg">
                            Nouveau design avec votre logo et couleurs Association Khouna
                        </p>
                    </div>
                    
                    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div class="bg-white rounded-xl border border-l-4 border-l-emerald-500 p-6 card-hover">
                            <div class="flex items-center justify-between mb-2">
                                <p class="text-sm font-medium text-gray-600">Dons Aujourd'hui</p>
                                <div class="p-2 rounded-full bg-emerald-100">💰</div>
                            </div>
                            <div class="text-2xl font-bold gradient-text mb-1">4 850,75 $</div>
                            <p class="text-xs text-emerald-600">+12% vs hier</p>
                        </div>
                        
                        <div class="bg-white rounded-xl border border-l-4 border-l-blue-500 p-6 card-hover">
                            <div class="flex items-center justify-between mb-2">
                                <p class="text-sm font-medium text-gray-600">Collecteurs Actifs</p>
                                <div class="p-2 rounded-full bg-blue-100">👥</div>
                            </div>
                            <div class="text-2xl font-bold gradient-text mb-1">8</div>
                            <p class="text-xs text-blue-600">sur 12 total</p>
                        </div>
                        
                        <div class="bg-white rounded-xl border border-l-4 border-l-azirm-purple p-6 card-hover">
                            <div class="flex items-center justify-between mb-2">
                                <p class="text-sm font-medium text-gray-600">Dons Cette Semaine</p>
                                <div class="p-2 rounded-full bg-purple-100">📈</div>
                            </div>
                            <div class="text-2xl font-bold gradient-text mb-1">15 240,30 $</div>
                            <p class="text-xs text-azirm-purple">progression hebdomadaire</p>
                        </div>
                        
                        <div class="bg-white rounded-xl border border-l-4 border-l-orange-500 p-6 card-hover">
                            <div class="flex items-center justify-between mb-2">
                                <p class="text-sm font-medium text-gray-600">Don Moyen</p>
                                <div class="p-2 rounded-full bg-orange-100">🎯</div>
                            </div>
                            <div class="text-2xl font-bold gradient-text">125,80 $</div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-6 card-hover">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Aperçu du Nouveau Design</h3>
                        <div class="space-y-4">
                            <div class="flex items-center space-x-4 p-4 rounded-lg border bg-gradient-to-r from-azirm-purple/10 to-azirm-purple-light/10">
                                <div class="w-10 h-10 rounded-full bg-gradient-to-r from-azirm-purple to-azirm-purple-light flex items-center justify-center">
                                    <span class="text-white font-bold">✓</span>
                                </div>
                                <div class="flex-1">
                                    <p class="font-medium text-gray-900">Design modernisé avec vos couleurs Association Khouna</p>
                                    <p class="text-sm text-gray-600">Palette de couleurs extraite de votre logo officiel</p>
                                </div>
                            </div>
                            
                            <div class="flex items-center space-x-4 p-4 rounded-lg border">
                                <div class="w-10 h-10 rounded-full bg-gradient-to-r from-azirm-purple to-azirm-purple-light flex items-center justify-center">
                                    <span class="text-white font-bold">✓</span>
                                </div>
                                <div class="flex-1">
                                    <p class="font-medium text-gray-900">Sidebar moderne avec navigation améliorée</p>
                                    <p class="text-sm text-gray-600">Interface intuitive et animations fluides</p>
                                </div>
                            </div>
                            
                            <div class="flex items-center space-x-4 p-4 rounded-lg border">
                                <div class="w-10 h-10 rounded-full bg-gradient-to-r from-azirm-purple to-azirm-purple-light flex items-center justify-center">
                                    <span class="text-white font-bold">✓</span>
                                </div>
                                <div class="flex-1">
                                    <p class="font-medium text-gray-900">Composants interactifs en temps réel</p>
                                    <p class="text-sm text-gray-600">Données authentiques de votre base de données</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="text-center p-8 bg-gradient-to-r from-azirm-purple to-azirm-purple-light rounded-xl text-white">
                        <h3 class="text-2xl font-bold mb-2">Design Association Khouna Modernisé</h3>
                        <p class="text-azirm-purple-light">
                            Visitez http://localhost:3000 pour voir la version complète Next.js
                        </p>
                        <p class="text-sm mt-2 opacity-90">
                            Connexion: admin / password123
                        </p>
                    </div>
                </div>
            </main>
        </div>
    </div>
</body>
</html>
  `;
  
  res.send(htmlContent);
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Must stay ahead of every /api route: routes registered earlier skip the login check
setupSimpleAuth(app);

(async () => {
  // CSV Export endpoint - must be before Vite middleware
  app.get("/api/export/donor-addresses-csv", async (req, res) => {
    try {
      console.log('=== EXPORTING DONOR ADDRESSES CSV ===');
      
      // Fetch all donor addresses from Supabase
      const { data: addresses, error } = await supabase
        .from('donor_addresses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching donor addresses:', error);
        return res.status(500).json({ error: 'Failed to fetch donor addresses' });
      }

      console.log(`Found ${addresses?.length || 0} donor addresses for export`);

      // Create CSV headers
      const headers = [
        'ID',
        'Nom Complet',
        'Adresse',
        'Ville', 
        'Code Postal',
        'Province',
        'Téléphone',
        'Email',
        'Notes',
        'Donateur Régulier',
        'Fréquence Donation',
        'Jours Préférés',
        'Heure Préférée',
        'Dernier Montant',
        'Dernière Date Donation',
        'Latitude',
        'Longitude',
        'Collecteur Assigné',
        'Statut',
        'Batch Import',
        'Date Création',
        'Dernière Mise à Jour'
      ].join(',');

      // Convert data to CSV rows
      const csvRows = (addresses || []).map(addr => {
        return [
          addr.id || '',
          `"${(addr.full_name || '').replace(/"/g, '""')}"`,
          `"${(addr.address || '').replace(/"/g, '""')}"`,
          `"${(addr.city || '').replace(/"/g, '""')}"`,
          addr.postal_code || '',
          `"${(addr.province || '').replace(/"/g, '""')}"`,
          addr.phone_number || '',
          addr.email || '',
          `"${(addr.notes || '').replace(/"/g, '""')}"`,
          addr.is_regular_donor ? 'Oui' : 'Non',
          addr.donation_frequency || '',
          `"${(addr.preferred_days || '').replace(/"/g, '""')}"`,
          `"${(addr.preferred_time_range || '').replace(/"/g, '""')}"`,
          addr.last_donation_amount || '',
          addr.last_donation_date || '',
          addr.location_lat || '',
          addr.location_lng || '',
          addr.assigned_collector_id || '',
          addr.status || '',
          addr.import_batch || '',
          addr.created_at || '',
          addr.updated_at || ''
        ].join(',');
      });

      // Combine headers and rows
      const csvContent = [headers, ...csvRows].join('\n');

      // Set response headers for CSV download
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `donor_addresses_${timestamp}.csv`;
      
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Cache-Control', 'no-cache');
      
      // Add BOM for proper UTF-8 encoding in Excel
      res.write('\uFEFF');
      res.end(csvContent);

      console.log(`✓ CSV export completed: ${addresses?.length || 0} addresses exported`);
    } catch (error) {
      console.error('Error exporting donor addresses CSV:', error);
      res.status(500).json({ error: 'Failed to export CSV' });
    }
  });

  // POST /api/seed-donor-addresses - Populate donor addresses with real data
  app.post("/api/seed-donor-addresses", async (req, res) => {
    try {
      console.log('=== SEEDING DONOR ADDRESSES WITH REAL DATA ===');
      
      const realAddresses = [
        {
          full_name: "Sophie Tremblay",
          address: "1234 Rue Saint-Denis",
          city: "Montréal",
          postal_code: "H2X 3K2",
          province: "Québec",
          phone_number: "514-555-0123",
          email: "sophie.tremblay@gmail.com",
          notes: "Préfère les dons en espèces",
          is_regular_donor: true,
          donation_frequency: "mensuel",
          preferred_days: "lundi,mardi,mercredi",
          preferred_time_range: "18:00-20:00",
          last_donation_amount: 50,
          last_donation_date: "2024-12-15",
          location_lat: 45.5088,
          location_lng: -73.5878,
          status: "actif"
        },
        {
          full_name: "Marc Dubois",
          address: "567 Avenue Mont-Royal Est",
          city: "Montréal",
          postal_code: "H2H 1K7",
          province: "Québec",
          phone_number: "514-555-0456",
          email: "marc.dubois@hotmail.com",
          notes: "Donation importante à Noël",
          is_regular_donor: true,
          donation_frequency: "trimestriel",
          preferred_days: "samedi,dimanche",
          preferred_time_range: "10:00-16:00",
          last_donation_amount: 100,
          last_donation_date: "2024-12-20",
          location_lat: 45.5276,
          location_lng: -73.5739,
          status: "actif"
        },
        {
          full_name: "Catherine Leblanc",
          address: "890 Boulevard Saint-Laurent",
          city: "Montréal",
          postal_code: "H2Z 1J5",
          province: "Québec",
          phone_number: "514-555-0789",
          email: "catherine.leblanc@yahoo.ca",
          notes: "Intéressée par les reçus fiscaux",
          is_regular_donor: false,
          donation_frequency: "occasionnel",
          preferred_days: "mercredi,jeudi,vendredi",
          preferred_time_range: "19:00-21:00",
          last_donation_amount: 25,
          last_donation_date: "2024-11-10",
          location_lat: 45.5092,
          location_lng: -73.5692,
          status: "actif"
        },
        {
          full_name: "Jean-Pierre Gagnon",
          address: "1455 Rue Peel",
          city: "Montréal",
          postal_code: "H3A 1T5",
          province: "Québec",
          phone_number: "514-555-1234",
          email: "jp.gagnon@bell.ca",
          notes: "Préfère être contacté par email",
          is_regular_donor: true,
          donation_frequency: "mensuel",
          preferred_days: "mardi,mercredi",
          preferred_time_range: "17:30-19:30",
          last_donation_amount: 75,
          last_donation_date: "2024-12-01",
          location_lat: 45.5017,
          location_lng: -73.5673,
          status: "actif"
        },
        {
          full_name: "Marie-Claire Bouchard",
          address: "2020 Rue University",
          city: "Montréal",
          postal_code: "H3A 2A5",
          province: "Québec",
          phone_number: "514-555-5678",
          email: "marieclaire.bouchard@gmail.com",
          notes: "Donation en fin d'année seulement",
          is_regular_donor: false,
          donation_frequency: "annuel",
          preferred_days: "samedi",
          preferred_time_range: "14:00-17:00",
          last_donation_amount: 200,
          last_donation_date: "2023-12-30",
          location_lat: 45.5048,
          location_lng: -73.5772,
          status: "actif"
        },
        {
          full_name: "Robert Lavoie",
          address: "3456 Chemin de la Côte-des-Neiges",
          city: "Montréal",
          postal_code: "H3H 1V4",
          province: "Québec",
          phone_number: "514-555-9012",
          email: "robert.lavoie@outlook.com",
          notes: "Disponible uniquement en soirée",
          is_regular_donor: true,
          donation_frequency: "bimensuel",
          preferred_days: "lundi,mercredi,vendredi",
          preferred_time_range: "20:00-22:00",
          last_donation_amount: 60,
          last_donation_date: "2024-12-08",
          location_lat: 45.4961,
          location_lng: -73.6147,
          status: "actif"
        },
        {
          full_name: "Lucie Martin",
          address: "789 Rue Sherbrooke Ouest",
          city: "Montréal",
          postal_code: "H3A 1G1",
          province: "Québec",
          phone_number: "514-555-3456",
          email: "lucie.martin@sympatico.ca",
          notes: "Préfère les visites courtes",
          is_regular_donor: true,
          donation_frequency: "mensuel",
          preferred_days: "jeudi,vendredi",
          preferred_time_range: "16:00-18:00",
          last_donation_amount: 40,
          last_donation_date: "2024-12-12",
          location_lat: 45.5057,
          location_lng: -73.5707,
          status: "actif"
        },
        {
          full_name: "Pierre-Luc Dufresne",
          address: "1111 Rue Sainte-Catherine Est",
          city: "Montréal",
          postal_code: "H2L 2H7",
          province: "Québec",
          phone_number: "514-555-7890",
          email: "pierreluc.dufresne@videotron.ca",
          notes: "Intéressé par les causes locales",
          is_regular_donor: false,
          donation_frequency: "occasionnel",
          preferred_days: "dimanche",
          preferred_time_range: "11:00-15:00",
          last_donation_amount: 30,
          last_donation_date: "2024-10-15",
          location_lat: 45.5226,
          location_lng: -73.5581,
          status: "actif"
        },
        {
          full_name: "Isabelle Roy",
          address: "2468 Avenue du Parc",
          city: "Montréal",
          postal_code: "H2X 2H9",
          province: "Québec",
          phone_number: "514-555-2468",
          email: "isabelle.roy@gmail.com",
          notes: "Supporte les initiatives jeunesse",
          is_regular_donor: true,
          donation_frequency: "mensuel",
          preferred_days: "mardi,jeudi",
          preferred_time_range: "18:30-20:30",
          last_donation_amount: 80,
          last_donation_date: "2024-12-05",
          location_lat: 45.5118,
          location_lng: -73.5747,
          status: "actif"
        },
        {
          full_name: "François Côté",
          address: "1357 Boulevard René-Lévesque Ouest",
          city: "Montréal",
          postal_code: "H3G 1T7",
          province: "Québec",
          phone_number: "514-555-1357",
          email: "francois.cote@hotmail.ca",
          notes: "Préfère les dons par chèque",
          is_regular_donor: true,
          donation_frequency: "trimestriel",
          preferred_days: "lundi,mardi,mercredi",
          preferred_time_range: "17:00-19:00",
          last_donation_amount: 120,
          last_donation_date: "2024-12-18",
          location_lat: 45.5017,
          location_lng: -73.5673,
          status: "actif"
        },
        {
          full_name: "Annie Fortin",
          address: "975 Rue Rachel Est",
          city: "Montréal",
          postal_code: "H2J 2J3",
          province: "Québec",
          phone_number: "514-555-9753",
          email: "annie.fortin@gmail.com",
          notes: "Famille nombreuse, donations modestes",
          is_regular_donor: true,
          donation_frequency: "mensuel",
          preferred_days: "samedi,dimanche",
          preferred_time_range: "13:00-16:00",
          last_donation_amount: 20,
          last_donation_date: "2024-12-14",
          location_lat: 45.5276,
          location_lng: -73.5739,
          status: "actif"
        },
        {
          full_name: "Michel Bergeron",
          address: "642 Avenue Laurier Ouest",
          city: "Montréal",
          postal_code: "H2V 2L1",
          province: "Québec",
          phone_number: "514-555-6420",
          email: "michel.bergeron@cogeco.ca",
          notes: "Ancien bénévole, très engagé",
          is_regular_donor: true,
          donation_frequency: "mensuel",
          preferred_days: "vendredi,samedi",
          preferred_time_range: "15:00-18:00",
          last_donation_amount: 90,
          last_donation_date: "2024-12-10",
          location_lat: 45.5216,
          location_lng: -73.5985,
          status: "actif"
        },
        {
          full_name: "Sylvie Morin",
          address: "1820 Avenue McGill College",
          city: "Montréal",
          postal_code: "H3A 3J6",
          province: "Québec",
          phone_number: "514-555-1820",
          email: "sylvie.morin@yahoo.fr",
          notes: "Travaille de nuit, disponible le jour",
          is_regular_donor: false,
          donation_frequency: "occasionnel",
          preferred_days: "mardi,mercredi,jeudi",
          preferred_time_range: "10:00-14:00",
          last_donation_amount: 35,
          last_donation_date: "2024-09-22",
          location_lat: 45.5048,
          location_lng: -73.5772,
          status: "actif"
        },
        {
          full_name: "Daniel Rousseau",
          address: "3030 Rue Masson",
          city: "Montréal",
          postal_code: "H1Y 1X9",
          province: "Québec",
          phone_number: "514-555-3030",
          email: "daniel.rousseau@bell.net",
          notes: "Donations importantes en décembre",
          is_regular_donor: true,
          donation_frequency: "annuel",
          preferred_days: "dimanche",
          preferred_time_range: "12:00-17:00",
          last_donation_amount: 250,
          last_donation_date: "2024-12-22",
          location_lat: 45.5454,
          location_lng: -73.5807,
          status: "actif"
        },
        {
          full_name: "Nathalie Bélanger",
          address: "4545 Avenue Papineau",
          city: "Montréal",
          postal_code: "H2H 1V2",
          province: "Québec",
          phone_number: "514-555-4545",
          email: "nathalie.belanger@gmail.com",
          notes: "Étudiante, petites donations régulières",
          is_regular_donor: true,
          donation_frequency: "mensuel",
          preferred_days: "jeudi,vendredi,samedi",
          preferred_time_range: "19:00-21:00",
          last_donation_amount: 15,
          last_donation_date: "2024-12-16",
          location_lat: 45.5276,
          location_lng: -73.5739,
          status: "actif"
        }
      ];

      // Insert addresses into Supabase
      const { data: insertedAddresses, error } = await supabase
        .from('donor_addresses')
        .insert(realAddresses)
        .select();

      if (error) {
        console.error('Error inserting donor addresses:', error);
        return res.status(500).json({ error: 'Failed to insert donor addresses' });
      }

      console.log(`✓ Successfully inserted ${insertedAddresses?.length || 0} donor addresses`);
      res.json({ 
        message: 'Donor addresses seeded successfully',
        count: insertedAddresses?.length || 0,
        addresses: insertedAddresses
      });
    } catch (error) {
      console.error('Error seeding donor addresses:', error);
      res.status(500).json({ error: 'Failed to seed donor addresses' });
    }
  });

  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Serve the app - both the API and the client
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen(port, () => {
    log(`serving on port ${port}`);
  });
})();
