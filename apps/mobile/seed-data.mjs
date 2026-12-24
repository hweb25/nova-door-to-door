import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper: random int between min and max
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min, max) => +(Math.random() * (max - min) + min).toFixed(2);

// Helper: random date in last N days
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(rand(7, 19), rand(0, 59), rand(0, 59));
  return d.toISOString();
};

// Helper: get next available ID for a table
async function getNextId(table) {
  const { data } = await supabase.from(table).select('id').order('id', { ascending: false }).limit(1);
  return (data && data.length > 0) ? data[0].id + 1 : 1;
}

async function seed() {
  console.log('🌱 Starting Association Khouna seed data...\n');

  // ============================================
  // 1. BUREAUX (Offices)
  // ============================================
  console.log('📍 Checking bureaux...');
  const { data: existingBureaux } = await supabase.from('bureau').select('id');

  if (!existingBureaux || existingBureaux.length === 0) {
    const bureaux = [
      { id: 1, nom: 'MCK - Molenbeek', adresse: '45 Rue de la Colonne, 1080 Molenbeek, Belgique', couleur: '#7C3AED' },
      { id: 2, nom: 'LSI - Saint-Josse', adresse: '12 Rue de la Loi, 1210 Saint-Josse, Belgique', couleur: '#2563EB' },
      { id: 3, nom: 'LDA - Anderlecht', adresse: '78 Boulevard Industriel, 1070 Anderlecht, Belgique', couleur: '#059669' },
    ];
    const { error } = await supabase.from('bureau').insert(bureaux);
    if (error) console.error('  ❌ Bureau insert error:', error.message);
    else console.log('  ✅ 3 bureaux created');
  } else {
    console.log(`  ℹ️ ${existingBureaux.length} bureaux already exist`);
  }

  // ============================================
  // 2. USERS (Collector accounts)
  // ============================================
  console.log('\n👤 Creating collector users...');

  const { data: existingUsers } = await supabase.from('users').select('id, email');
  const existingEmails = (existingUsers || []).map(u => u.email);

  const seedPassword = process.env.SEED_USER_PASSWORD || 'CHANGE_ME_IN_ENV';

  const collectorUsers = [
    { username: 'yassine.b', password: seedPassword, email: 'yassine.b@azirm.org', full_name: 'Yassine Benali', role: 'collector', phone_number: '+32 471 23 45 67', status: 'actif', bureau_id: 1 },
    { username: 'fatima.z', password: seedPassword, email: 'fatima.z@azirm.org', full_name: 'Fatima Zahra El Amrani', role: 'collector', phone_number: '+32 472 34 56 78', status: 'actif', bureau_id: 1 },
    { username: 'mehdi.k', password: seedPassword, email: 'mehdi.k@azirm.org', full_name: 'Mehdi Khattabi', role: 'collector', phone_number: '+32 473 45 67 89', status: 'actif', bureau_id: 2 },
    { username: 'amina.r', password: seedPassword, email: 'amina.r@azirm.org', full_name: 'Amina Rahmani', role: 'collector', phone_number: '+32 474 56 78 90', status: 'actif', bureau_id: 2 },
    { username: 'omar.s', password: seedPassword, email: 'omar.s@azirm.org', full_name: 'Omar Saidi', role: 'collector', phone_number: '+32 475 67 89 01', status: 'actif', bureau_id: 3 },
    { username: 'leila.m', password: seedPassword, email: 'leila.m@azirm.org', full_name: 'Leila Mansouri', role: 'collector', phone_number: '+32 476 78 90 12', status: 'actif', bureau_id: 3 },
    { username: 'karim.d', password: seedPassword, email: 'karim.d@azirm.org', full_name: 'Karim Daoudi', role: 'collector', phone_number: '+32 477 89 01 23', status: 'actif', bureau_id: 1 },
    { username: 'sarah.t', password: seedPassword, email: 'sarah.t@azirm.org', full_name: 'Sarah Tazi', role: 'collector', phone_number: '+32 478 90 12 34', status: 'actif', bureau_id: 2 },
  ];

  let nextUserId = await getNextId('users');
  const newUserIds = {};

  for (const u of collectorUsers) {
    if (existingEmails.includes(u.email)) {
      const existing = existingUsers.find(eu => eu.email === u.email);
      newUserIds[u.email] = existing.id;
      console.log(`  ℹ️ ${u.full_name} already exists (ID: ${existing.id})`);
      continue;
    }
    const userData = { id: nextUserId, ...u };
    const { error } = await supabase.from('users').insert(userData);
    if (error) {
      console.error(`  ❌ Error creating ${u.full_name}:`, error.message);
    } else {
      newUserIds[u.email] = nextUserId;
      console.log(`  ✅ ${u.full_name} created (ID: ${nextUserId})`);
      nextUserId++;
    }
  }

  // ============================================
  // 3. COLLECTORS (Linked to users)
  // ============================================
  console.log('\n🎒 Creating collector profiles...');

  let nextCollectorId = await getNextId('collectors');
  const collectorMap = {}; // email -> collector_id

  for (const u of collectorUsers) {
    const userId = newUserIds[u.email];
    if (!userId) continue;

    // Check if collector already exists for this user
    const { data: existing } = await supabase.from('collectors').select('id').eq('user_id', userId).single();
    if (existing) {
      collectorMap[u.email] = existing.id;
      console.log(`  ℹ️ Collector for ${u.full_name} exists (ID: ${existing.id})`);
      continue;
    }

    const collectorData = {
      id: nextCollectorId,
      user_id: userId,
      status: 'active',
      wallet_balance: randFloat(50, 800),
      total_collected: rand(500, 15000),
      rating: randFloat(3.5, 5.0),
      bonus_multiplier: randFloat(1.0, 1.5),
      hours_served: randFloat(20, 300),
      commission: String(randFloat(100, 2500)),
      training_progress: ['completed', 'in_progress', 'completed', 'completed'][rand(0, 3)],
      caution: String(rand(100, 500)),
      capital: String(rand(0, 1000)),
      courant: String(randFloat(0, 500)),
      epargne: String(randFloat(0, 300)),
    };

    const { error } = await supabase.from('collectors').insert(collectorData);
    if (error) {
      console.error(`  ❌ Error creating collector for ${u.full_name}:`, error.message);
    } else {
      collectorMap[u.email] = nextCollectorId;
      console.log(`  ✅ Collector ${u.full_name} (ID: ${nextCollectorId}, collected: ${collectorData.total_collected}€)`);
      nextCollectorId++;
    }
  }

  // Also make sure admin has a collector record
  const { data: adminUser } = await supabase.from('users').select('id').eq('email', 'admin@azirm.org').single();
  if (adminUser) {
    const { data: adminCollector } = await supabase.from('collectors').select('id').eq('user_id', adminUser.id).single();
    if (adminCollector) {
      collectorMap['admin@azirm.org'] = adminCollector.id;
      // Update admin collector with realistic data
      await supabase.from('collectors').update({
        total_collected: 8750,
        wallet_balance: 425.50,
        rating: 4.8,
        bonus_multiplier: 1.35,
        hours_served: 186.5,
        commission: '2187.50',
        status: 'active',
        training_progress: 'completed',
      }).eq('id', adminCollector.id);
      console.log(`  ✅ Admin collector updated with realistic data (ID: ${adminCollector.id})`);
    }
  }

  const allCollectorIds = Object.values(collectorMap);
  console.log(`\n  📊 Total collectors: ${allCollectorIds.length}`);

  // ============================================
  // 4. DONOR ADDRESSES (Missions)
  // ============================================
  console.log('\n🏠 Creating donor addresses (missions)...');

  const { data: existingAddresses } = await supabase.from('donor_addresses').select('id');

  if (!existingAddresses || existingAddresses.length < 10) {
    let nextAddrId = await getNextId('donor_addresses');

    // Real Brussels area addresses with GPS coordinates
    const addresses = [
      // Bureau 1 - Molenbeek area
      { address: '23 Rue de Ribaucourt, 1080 Molenbeek', location_lat: '50.8563', location_lng: '4.3387', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
      { address: '45 Chaussée de Gand, 1080 Molenbeek', location_lat: '50.8545', location_lng: '4.3312', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
      { address: '12 Rue Piers, 1080 Molenbeek', location_lat: '50.8530', location_lng: '4.3350', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
      { address: '67 Boulevard Léopold II, 1080 Molenbeek', location_lat: '50.8572', location_lng: '4.3401', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
      { address: '8 Rue de la Borne, 1080 Molenbeek', location_lat: '50.8555', location_lng: '4.3365', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
      { address: '34 Rue de Manchester, 1080 Molenbeek', location_lat: '50.8520', location_lng: '4.3290', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
      { address: '91 Rue Heyvaert, 1080 Molenbeek', location_lat: '50.8490', location_lng: '4.3340', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
      // Bureau 2 - Saint-Josse area
      { address: '15 Rue de la Loi, 1210 Saint-Josse', location_lat: '50.8510', location_lng: '4.3720', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
      { address: '28 Chaussée de Louvain, 1210 Saint-Josse', location_lat: '50.8540', location_lng: '4.3750', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
      { address: '52 Rue de la Limite, 1210 Saint-Josse', location_lat: '50.8555', location_lng: '4.3700', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
      { address: '7 Place Saint-Josse, 1210 Saint-Josse', location_lat: '50.8530', location_lng: '4.3710', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
      { address: '41 Rue Traversière, 1210 Saint-Josse', location_lat: '50.8545', location_lng: '4.3730', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
      { address: '19 Rue de la Charité, 1210 Saint-Josse', location_lat: '50.8520', location_lng: '4.3680', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
      // Bureau 3 - Anderlecht area
      { address: '33 Rue Wayez, 1070 Anderlecht', location_lat: '50.8370', location_lng: '4.3200', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
      { address: '56 Chaussée de Mons, 1070 Anderlecht', location_lat: '50.8340', location_lng: '4.3150', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
      { address: '14 Rue Vétérinaire, 1070 Anderlecht', location_lat: '50.8390', location_lng: '4.3230', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
      { address: '72 Boulevard Sylvain Dupuis, 1070 Anderlecht', location_lat: '50.8350', location_lng: '4.3100', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
      { address: '9 Rue de la Procession, 1070 Anderlecht', location_lat: '50.8400', location_lng: '4.3250', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
      { address: '48 Rue Eloy, 1070 Anderlecht', location_lat: '50.8380', location_lng: '4.3180', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
    ];

    const statuses = ['non visité', 'non visité', 'non visité', 'visité et accepté', 'visité et refusé', 'visité absent'];

    for (const addr of addresses) {
      const addrData = {
        id: nextAddrId,
        ...addr,
        status: statuses[rand(0, statuses.length - 1)],
        collector_id: allCollectorIds[rand(0, allCollectorIds.length - 1)],
        count: rand(0, 5),
        updated_at: daysAgo(rand(0, 30)),
      };
      const { error } = await supabase.from('donor_addresses').insert(addrData);
      if (error) {
        console.error(`  ❌ Address error (${addr.address}):`, error.message);
      } else {
        console.log(`  ✅ ${addr.address}`);
        nextAddrId++;
      }
    }
  } else {
    console.log(`  ℹ️ ${existingAddresses.length} addresses already exist`);
  }

  // ============================================
  // 5. DONATIONS (Realistic history)
  // ============================================
  console.log('\n💰 Creating donation records...');

  const { data: existingDonations } = await supabase.from('donations').select('id');

  if (!existingDonations || existingDonations.length < 20) {
    const { data: allAddresses } = await supabase.from('donor_addresses').select('id').limit(50);
    const addressIds = (allAddresses || []).map(a => a.id);

    const donorNames = [
      'Jean-Pierre Dupont', 'Marie Claessens', 'Ahmed Benmoussa', 'Sophie Van der Berg',
      'Hassan El Idrissi', 'Isabelle Fontaine', 'Mohammed Alami', 'Catherine Peeters',
      'Rachid Bouazza', 'Anne-Marie Janssens', 'Youssef Tazi', 'Nathalie Lemaire',
      'Khalid Fassi', 'Christine Wouters', 'Mustapha Berrada', 'Françoise Delcourt',
      'Abdel Kader Hamidi', 'Sylvie Vandenberghe', 'Samir Bennani', 'Dominique Laurent',
      'Fatna Ouazzani', 'Pierre Michaux', 'Khadija El Amri', 'Luc Desmet',
      'Zineb Chraibi', 'Philippe Martin', 'Naima Senhaji', 'Thierry Dumont',
      'Aicha Moussaoui', 'Bernard Claes', 'Samira Lahlou', 'Georges Willems',
    ];

    const paymentMethods = ['Espèces', 'Espèces', 'Espèces', 'Carte bancaire', 'Carte bancaire', 'Virement', 'Chèque'];
    const donationStatuses = ['completed', 'completed', 'completed', 'completed', 'pending'];

    let nextDonId = await getNextId('donations');

    // Create 80 donations spread over last 60 days
    for (let i = 0; i < 80; i++) {
      const donorName = donorNames[rand(0, donorNames.length - 1)];
      const emailBase = donorName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, '').replace(/ /g, '.');
      const day = rand(0, 60);

      const donation = {
        id: nextDonId,
        amount: [10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200][rand(0, 10)],
        donor_name: donorName,
        donor_email: `${emailBase}@gmail.com`,
        payment_method: paymentMethods[rand(0, paymentMethods.length - 1)],
        collector_id: allCollectorIds[rand(0, allCollectorIds.length - 1)],
        status: donationStatuses[rand(0, donationStatuses.length - 1)],
        address_id: addressIds.length > 0 ? addressIds[rand(0, addressIds.length - 1)] : null,
        created_at: daysAgo(day),
        updated_at: daysAgo(day),
        wants_receipt: Math.random() > 0.6,
        location_lat: 50.83 + Math.random() * 0.03,
        location_lng: 4.31 + Math.random() * 0.07,
      };

      const { error } = await supabase.from('donations').insert(donation);
      if (error) {
        console.error(`  ❌ Donation #${i + 1} error:`, error.message);
      } else {
        nextDonId++;
      }
    }
    console.log('  ✅ 80 donations created (last 60 days)');

    // Create 15 donations for TODAY specifically (for dashboard)
    for (let i = 0; i < 15; i++) {
      const donorName = donorNames[rand(0, donorNames.length - 1)];
      const emailBase = donorName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, '').replace(/ /g, '.');

      const now = new Date();
      now.setHours(rand(8, 17), rand(0, 59), rand(0, 59));

      const donation = {
        id: nextDonId,
        amount: [10, 15, 20, 25, 30, 50, 75, 100][rand(0, 7)],
        donor_name: donorName,
        donor_email: `${emailBase}@gmail.com`,
        payment_method: paymentMethods[rand(0, paymentMethods.length - 1)],
        collector_id: allCollectorIds[rand(0, allCollectorIds.length - 1)],
        status: 'completed',
        address_id: addressIds.length > 0 ? addressIds[rand(0, addressIds.length - 1)] : null,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
        wants_receipt: Math.random() > 0.5,
        location_lat: 50.83 + Math.random() * 0.03,
        location_lng: 4.31 + Math.random() * 0.07,
      };

      const { error } = await supabase.from('donations').insert(donation);
      if (!error) nextDonId++;
    }
    console.log('  ✅ 15 donations created for TODAY');

  } else {
    console.log(`  ℹ️ ${existingDonations.length} donations already exist`);
  }

  // ============================================
  // 6. COLLECTOR LOCATIONS (GPS tracking)
  // ============================================
  console.log('\n📡 Creating collector location history...');

  const { data: existingLocations } = await supabase.from('collector_locations').select('id');

  if (!existingLocations || existingLocations.length < 10) {
    let nextLocId = await getNextId('collector_locations');

    // Create location traces for today for each collector
    for (const cId of allCollectorIds) {
      const baseLat = 50.835 + Math.random() * 0.025;
      const baseLng = 4.315 + Math.random() * 0.06;

      // 10-15 location pings per collector today
      const pings = rand(10, 15);
      for (let j = 0; j < pings; j++) {
        const now = new Date();
        now.setHours(8 + Math.floor(j * 0.7), rand(0, 59), rand(0, 59));

        const loc = {
          id: nextLocId,
          collector_id: cId,
          latitude: String(baseLat + (Math.random() - 0.5) * 0.01),
          longitude: String(baseLng + (Math.random() - 0.5) * 0.01),
          status: ['active', 'active', 'active', 'collected', 'en_route'][rand(0, 4)],
          timestamp: now.toISOString(),
        };

        const { error } = await supabase.from('collector_locations').insert(loc);
        if (!error) nextLocId++;
      }
    }
    console.log(`  ✅ Location traces created for ${allCollectorIds.length} collectors`);
  } else {
    console.log(`  ℹ️ ${existingLocations.length} locations already exist`);
  }

  // ============================================
  // 7. NOTIFICATIONS
  // ============================================
  console.log('\n🔔 Creating notifications...');

  const { data: existingNotifs } = await supabase.from('notifications').select('id');

  if (!existingNotifs || existingNotifs.length < 5) {
    let nextNotifId = await getNextId('notifications');
    const allUserIds = Object.values(newUserIds);
    if (adminUser) allUserIds.push(adminUser.id);

    const notifications = [
      { title: 'Bienvenue sur Association Khouna !', message: 'Votre compte collecteur est activé. Bonne collecte !', type: 'success', read: true },
      { title: 'Nouvel objectif hebdomadaire', message: 'Objectif : 500€ de collecte cette semaine. Vous pouvez le faire !', type: 'info', read: false },
      { title: 'Commission versée', message: 'Votre commission de 187.50€ a été créditée sur votre compte.', type: 'success', read: true },
      { title: 'Nouvelle zone assignée', message: 'Vous avez 5 nouvelles adresses à visiter dans le quartier Molenbeek.', type: 'info', read: false },
      { title: 'Formation obligatoire', message: 'Complétez le module "Gestion des objections" avant vendredi.', type: 'warning', read: false },
      { title: 'Top collecteur du mois !', message: 'Félicitations ! Vous êtes dans le Top 3 des collecteurs ce mois-ci.', type: 'success', read: true },
      { title: 'Rappel : Rapport journalier', message: 'N\'oubliez pas de soumettre votre rapport de collecte avant 18h.', type: 'info', read: false },
      { title: 'Bonus activé', message: 'Votre multiplicateur de bonus est passé à x1.35. Continuez !', type: 'success', read: false },
    ];

    for (const userId of allUserIds) {
      const notifCount = rand(3, notifications.length);
      for (let i = 0; i < notifCount; i++) {
        const notif = notifications[i];
        const data = {
          id: nextNotifId,
          user_id: userId,
          title: notif.title,
          message: notif.message,
          type: notif.type,
          read: notif.read,
          created_at: daysAgo(rand(0, 14)),
        };
        const { error } = await supabase.from('notifications').insert(data);
        if (!error) nextNotifId++;
      }
    }
    console.log(`  ✅ Notifications created for ${allUserIds.length} users`);
  } else {
    console.log(`  ℹ️ ${existingNotifs.length} notifications already exist`);
  }

  // ============================================
  // 8. UPDATE COLLECTOR TOTALS (recalculate from actual donations)
  // ============================================
  console.log('\n📊 Recalculating collector totals from donations...');

  for (const [email, cId] of Object.entries(collectorMap)) {
    const { data: donations } = await supabase
      .from('donations')
      .select('amount')
      .eq('collector_id', cId)
      .eq('status', 'completed');

    if (donations && donations.length > 0) {
      const totalCollected = donations.reduce((sum, d) => sum + (d.amount || 0), 0);
      const commission = totalCollected * 0.35;

      await supabase.from('collectors').update({
        total_collected: Math.round(totalCollected),
        commission: String(commission.toFixed(2)),
        wallet_balance: +(commission * 0.6).toFixed(2), // 60% already withdrawn
      }).eq('id', cId);

      console.log(`  ✅ ${email}: ${totalCollected}€ collected, ${commission.toFixed(2)}€ commission`);
    }
  }

  // ============================================
  // SUMMARY
  // ============================================
  console.log('\n' + '='.repeat(50));
  console.log('🎉 SEED DATA COMPLETE!');
  console.log('='.repeat(50));
  console.log('\n📋 Demo Accounts (for mobile app):');
  console.log('─'.repeat(40));
  console.log('  👑 Admin:    admin@azirm.org / [see SEED_ADMIN_PASSWORD env var]');
  console.log('  👤 Yassine:  yassine.b@azirm.org / [see SEED_USER_PASSWORD env var]');
  console.log('  👤 Fatima:   fatima.z@azirm.org / [see SEED_USER_PASSWORD env var]');
  console.log('  👤 Mehdi:    mehdi.k@azirm.org / [see SEED_USER_PASSWORD env var]');
  console.log('  👤 Amina:    amina.r@azirm.org / [see SEED_USER_PASSWORD env var]');
  console.log('  👤 Omar:     omar.s@azirm.org / [see SEED_USER_PASSWORD env var]');
  console.log('  👤 Leila:    leila.m@azirm.org / [see SEED_USER_PASSWORD env var]');
  console.log('  👤 Karim:    karim.d@azirm.org / [see SEED_USER_PASSWORD env var]');
  console.log('  👤 Sarah:    sarah.t@azirm.org / [see SEED_USER_PASSWORD env var]');
  console.log('\n✅ All accounts have bureau_id assigned');
  console.log('✅ Donations spread over 60 days + today');
  console.log('✅ Missions with Brussels addresses and GPS');
  console.log('✅ Collector location tracking enabled');
  console.log('✅ Notifications for all users');
}

seed().catch(err => {
  console.error('💥 Fatal error:', err);
  process.exit(1);
});
