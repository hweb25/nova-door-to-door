const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// 8 collectors mapped to user IDs and bureau zones
const collectors = [
  { id: 119, user_id: 50, name: 'Yassine Benali', bureau_id: 1 },
  { id: 120, user_id: 51, name: 'Fatima Zahra El Amrani', bureau_id: 1 },
  { id: 121, user_id: 52, name: 'Mehdi Khattabi', bureau_id: 2 },
  { id: 122, user_id: 53, name: 'Amina Rahmani', bureau_id: 2 },
  { id: 123, user_id: 54, name: 'Omar Saidi', bureau_id: 3 },
  { id: 124, user_id: 55, name: 'Leila Mansouri', bureau_id: 3 },
  { id: 125, user_id: 56, name: 'Karim Daoudi', bureau_id: 1 },
  { id: 126, user_id: 57, name: 'Sarah Tazi', bureau_id: 2 },
];

// Real Montreal residential addresses grouped by bureau zone
const addressesByZone = {
  1: [
    { address: '5234 Avenue du Parc', lat: '45.5182', lng: '-73.6076', ville: 'Montréal', cp: 'H2V 4G2' },
    { address: '5318 Rue Saint-Urbain', lat: '45.5191', lng: '-73.6032', ville: 'Montréal', cp: 'H2T 2X1' },
    { address: '5401 Avenue de l\'Esplanade', lat: '45.5198', lng: '-73.6001', ville: 'Montréal', cp: 'H2T 2Z8' },
    { address: '131 Avenue Fairmount Ouest', lat: '45.5215', lng: '-73.5982', ville: 'Montréal', cp: 'H2T 2M4' },
    { address: '5510 Rue Hutchison', lat: '45.5225', lng: '-73.5999', ville: 'Montréal', cp: 'H2V 4B5' },
    { address: '5125 Rue Waverly', lat: '45.5163', lng: '-73.6012', ville: 'Montréal', cp: 'H2T 2X7' },
    { address: '380 Avenue Laurier Ouest', lat: '45.5237', lng: '-73.5951', ville: 'Montréal', cp: 'H2V 2K7' },
    { address: '5643 Avenue du Parc', lat: '45.5245', lng: '-73.6078', ville: 'Montréal', cp: 'H2V 4H3' },
    { address: '5201 Rue Saint-Dominique', lat: '45.5179', lng: '-73.6025', ville: 'Montréal', cp: 'H2T 1V2' },
    { address: '155 Avenue Van Horne', lat: '45.5258', lng: '-73.6045', ville: 'Montréal', cp: 'H2V 1J3' },
    { address: '5089 Avenue de Gaspé', lat: '45.5155', lng: '-73.5984', ville: 'Montréal', cp: 'H2J 2W8' },
    { address: '5367 Boulevard Saint-Laurent', lat: '45.5195', lng: '-73.5988', ville: 'Montréal', cp: 'H2T 1S8' },
    { address: '5478 Rue Clark', lat: '45.5210', lng: '-73.6015', ville: 'Montréal', cp: 'H2T 2V5' },
    { address: '5150 Rue Jeanne-Mance', lat: '45.5168', lng: '-73.5970', ville: 'Montréal', cp: 'H2V 4K2' },
    { address: '5590 Rue Durocher', lat: '45.5238', lng: '-73.6035', ville: 'Montréal', cp: 'H2V 3Y3' },
    { address: '268 Avenue Bernard Ouest', lat: '45.5270', lng: '-73.6055', ville: 'Montréal', cp: 'H2V 1T5' },
    { address: '5715 Rue Hutchison', lat: '45.5265', lng: '-73.6002', ville: 'Montréal', cp: 'H2V 4B9' },
    { address: '5299 Avenue Casgrain', lat: '45.5185', lng: '-73.5952', ville: 'Montréal', cp: 'H2T 1X3' },
    { address: '5432 Rue Saint-Urbain', lat: '45.5202', lng: '-73.6038', ville: 'Montréal', cp: 'H2T 2X5' },
    { address: '5175 Rue Maguire', lat: '45.5171', lng: '-73.6042', ville: 'Montréal', cp: 'H2T 1Y8' },
    { address: '5622 Rue Waverly', lat: '45.5240', lng: '-73.6020', ville: 'Montréal', cp: 'H2T 2Y2' },
    { address: '5345 Avenue de l\'Esplanade', lat: '45.5192', lng: '-73.5998', ville: 'Montréal', cp: 'H2T 2Z6' },
    { address: '5501 Rue Jeanne-Mance', lat: '45.5219', lng: '-73.5975', ville: 'Montréal', cp: 'H2V 4K8' },
    { address: '5280 Avenue du Parc', lat: '45.5187', lng: '-73.6072', ville: 'Montréal', cp: 'H2V 4G5' },
    { address: '5455 Rue Clark', lat: '45.5207', lng: '-73.6010', ville: 'Montréal', cp: 'H2T 2V3' },
    { address: '165 Avenue Laurier Ouest', lat: '45.5234', lng: '-73.5945', ville: 'Montréal', cp: 'H2T 2N8' },
    { address: '5690 Rue Saint-Dominique', lat: '45.5252', lng: '-73.6028', ville: 'Montréal', cp: 'H2T 1V8' },
    { address: '5100 Rue Durocher', lat: '45.5160', lng: '-73.6030', ville: 'Montréal', cp: 'H2V 3Y1' },
    { address: '5380 Avenue Casgrain', lat: '45.5195', lng: '-73.5956', ville: 'Montréal', cp: 'H2T 1X7' },
    { address: '5555 Boulevard Saint-Laurent', lat: '45.5222', lng: '-73.5990', ville: 'Montréal', cp: 'H2T 1S9' },
  ],
  2: [
    { address: '4250 Rue Saint-Denis', lat: '45.5228', lng: '-73.5788', ville: 'Montréal', cp: 'H2J 2K9' },
    { address: '4180 Avenue de l\'Hôtel-de-Ville', lat: '45.5218', lng: '-73.5772', ville: 'Montréal', cp: 'H2W 2G7' },
    { address: '4312 Rue Drolet', lat: '45.5238', lng: '-73.5800', ville: 'Montréal', cp: 'H2W 2L5' },
    { address: '4075 Rue Saint-Hubert', lat: '45.5202', lng: '-73.5755', ville: 'Montréal', cp: 'H2L 4A7' },
    { address: '4445 Avenue Christophe-Colomb', lat: '45.5255', lng: '-73.5738', ville: 'Montréal', cp: 'H2J 3G5' },
    { address: '4200 Rue Berri', lat: '45.5222', lng: '-73.5765', ville: 'Montréal', cp: 'H2J 2P8' },
    { address: '4390 Avenue de Lorimier', lat: '45.5245', lng: '-73.5720', ville: 'Montréal', cp: 'H2H 2B4' },
    { address: '4501 Rue Marquette', lat: '45.5262', lng: '-73.5705', ville: 'Montréal', cp: 'H2J 3Y2' },
    { address: '4155 Rue Rivard', lat: '45.5210', lng: '-73.5782', ville: 'Montréal', cp: 'H2J 1K9' },
    { address: '4278 Rue de Mentana', lat: '45.5232', lng: '-73.5795', ville: 'Montréal', cp: 'H2J 3A6' },
    { address: '4520 Rue Boyer', lat: '45.5268', lng: '-73.5712', ville: 'Montréal', cp: 'H2J 3E3' },
    { address: '4100 Rue Saint-André', lat: '45.5205', lng: '-73.5750', ville: 'Montréal', cp: 'H2L 3T9' },
    { address: '4350 Avenue Papineau', lat: '45.5242', lng: '-73.5702', ville: 'Montréal', cp: 'H2H 1T3' },
    { address: '4600 Rue Garnier', lat: '45.5275', lng: '-73.5690', ville: 'Montréal', cp: 'H2J 3S4' },
    { address: '4225 Rue de Brébeuf', lat: '45.5225', lng: '-73.5808', ville: 'Montréal', cp: 'H2J 3L2' },
    { address: '4412 Rue Fabre', lat: '45.5250', lng: '-73.5698', ville: 'Montréal', cp: 'H2J 3T9' },
    { address: '4050 Boulevard Saint-Laurent', lat: '45.5195', lng: '-73.5818', ville: 'Montréal', cp: 'H2W 1Y7' },
    { address: '4488 Rue de la Roche', lat: '45.5258', lng: '-73.5725', ville: 'Montréal', cp: 'H2J 3H8' },
    { address: '4175 Rue Saint-Christophe', lat: '45.5215', lng: '-73.5760', ville: 'Montréal', cp: 'H2L 3W8' },
    { address: '4555 Avenue du Mont-Royal Est', lat: '45.5270', lng: '-73.5680', ville: 'Montréal', cp: 'H2J 1W8' },
    { address: '4340 Rue Rachel Est', lat: '45.5240', lng: '-73.5735', ville: 'Montréal', cp: 'H2J 2H5' },
    { address: '4130 Rue Marie-Anne Est', lat: '45.5208', lng: '-73.5742', ville: 'Montréal', cp: 'H2J 2E3' },
    { address: '4460 Rue Gilford', lat: '45.5255', lng: '-73.5710', ville: 'Montréal', cp: 'H2J 1N8' },
    { address: '4290 Rue des Érables', lat: '45.5235', lng: '-73.5748', ville: 'Montréal', cp: 'H2J 1Z5' },
    { address: '4375 Rue Chambord', lat: '45.5248', lng: '-73.5695', ville: 'Montréal', cp: 'H2J 3N2' },
    { address: '4550 Rue Messier', lat: '45.5272', lng: '-73.5688', ville: 'Montréal', cp: 'H2H 2J5' },
    { address: '4210 Rue Parthenais', lat: '45.5225', lng: '-73.5680', ville: 'Montréal', cp: 'H2K 3S2' },
    { address: '4080 Rue de Bordeaux', lat: '45.5200', lng: '-73.5715', ville: 'Montréal', cp: 'H2H 1Z6' },
    { address: '4425 Rue des Érables', lat: '45.5252', lng: '-73.5750', ville: 'Montréal', cp: 'H2J 1Z8' },
    { address: '4305 Rue Cartier', lat: '45.5238', lng: '-73.5728', ville: 'Montréal', cp: 'H2H 1X6' },
  ],
  3: [
    { address: '1250 Rue Saint-Denis', lat: '45.5128', lng: '-73.5628', ville: 'Montréal', cp: 'H2X 3J5' },
    { address: '1180 Rue de Bullion', lat: '45.5118', lng: '-73.5645', ville: 'Montréal', cp: 'H2X 2Z7' },
    { address: '1340 Rue Sainte-Élisabeth', lat: '45.5135', lng: '-73.5638', ville: 'Montréal', cp: 'H2X 3B3' },
    { address: '1050 Rue Saint-Hubert', lat: '45.5105', lng: '-73.5615', ville: 'Montréal', cp: 'H2L 3Y5' },
    { address: '1420 Rue Berri', lat: '45.5145', lng: '-73.5622', ville: 'Montréal', cp: 'H2L 1G4' },
    { address: '1275 Boulevard de Maisonneuve Est', lat: '45.5130', lng: '-73.5635', ville: 'Montréal', cp: 'H2L 2C6' },
    { address: '1100 Rue Sanguinet', lat: '45.5110', lng: '-73.5632', ville: 'Montréal', cp: 'H2X 3E2' },
    { address: '1500 Rue Ontario Est', lat: '45.5155', lng: '-73.5608', ville: 'Montréal', cp: 'H2L 1R9' },
    { address: '1225 Avenue de l\'Hôtel-de-Ville', lat: '45.5125', lng: '-73.5618', ville: 'Montréal', cp: 'H2X 3A8' },
    { address: '1375 Rue de la Visitation', lat: '45.5140', lng: '-73.5602', ville: 'Montréal', cp: 'H2L 3B2' },
    { address: '1450 Rue Amherst', lat: '45.5148', lng: '-73.5598', ville: 'Montréal', cp: 'H2L 3L2' },
    { address: '1150 Rue Wolfe', lat: '45.5115', lng: '-73.5590', ville: 'Montréal', cp: 'H2L 3L8' },
    { address: '1300 Rue Robin', lat: '45.5132', lng: '-73.5612', ville: 'Montréal', cp: 'H2L 3P5' },
    { address: '1525 Rue Panet', lat: '45.5158', lng: '-73.5585', ville: 'Montréal', cp: 'H2L 2Z1' },
    { address: '1080 Rue Champlain', lat: '45.5102', lng: '-73.5575', ville: 'Montréal', cp: 'H2L 2R7' },
    { address: '1410 Rue Plessis', lat: '45.5142', lng: '-73.5580', ville: 'Montréal', cp: 'H2L 2P5' },
    { address: '1200 Rue Saint-André', lat: '45.5122', lng: '-73.5605', ville: 'Montréal', cp: 'H2L 3T2' },
    { address: '1550 Rue Dorion', lat: '45.5162', lng: '-73.5572', ville: 'Montréal', cp: 'H2K 3M5' },
    { address: '1325 Rue Saint-Christophe', lat: '45.5135', lng: '-73.5625', ville: 'Montréal', cp: 'H2L 3W2' },
    { address: '1475 Rue Beaudry', lat: '45.5152', lng: '-73.5595', ville: 'Montréal', cp: 'H2L 3E8' },
    { address: '1125 Rue de Montigny', lat: '45.5112', lng: '-73.5640', ville: 'Montréal', cp: 'H2L 1G8' },
    { address: '1360 Rue Fullum', lat: '45.5138', lng: '-73.5568', ville: 'Montréal', cp: 'H2K 3L1' },
    { address: '1490 Rue Lafontaine', lat: '45.5150', lng: '-73.5610', ville: 'Montréal', cp: 'H2L 2B2' },
    { address: '1070 Rue Cartier', lat: '45.5100', lng: '-73.5588', ville: 'Montréal', cp: 'H2K 4C7' },
    { address: '1285 Rue Sherbrooke Est', lat: '45.5128', lng: '-73.5598', ville: 'Montréal', cp: 'H2L 1L3' },
    { address: '1440 Rue Alexandre-DeSève', lat: '45.5145', lng: '-73.5578', ville: 'Montréal', cp: 'H2L 2V2' },
    { address: '1190 Rue Atateken', lat: '45.5120', lng: '-73.5608', ville: 'Montréal', cp: 'H2L 3K5' },
    { address: '1510 Avenue Papineau', lat: '45.5158', lng: '-73.5565', ville: 'Montréal', cp: 'H2K 4J3' },
    { address: '1235 Rue de Bordeaux', lat: '45.5125', lng: '-73.5582', ville: 'Montréal', cp: 'H2K 3Y8' },
    { address: '1395 Rue Parthenais', lat: '45.5140', lng: '-73.5560', ville: 'Montréal', cp: 'H2K 3T2' },
  ],
};

const donorNames = [
  'Jean-Pierre Tremblay', 'Marie-Claire Gagnon', 'Pierre Bouchard', 'Sophie Lavoie',
  'François Côté', 'Isabelle Roy', 'Michel Pelletier', 'Nathalie Bergeron',
  'André Gauthier', 'Julie Morin', 'Luc Fortin', 'Diane Bélanger',
  'Stéphane Ouellet', 'Chantal Dubois', 'Yves Marchand', 'Sylvie Lemieux',
  'Jacques Caron', 'Hélène Poirier', 'Robert Simard', 'Manon Girard',
  'Claude Deschênes', 'Josée Boucher', 'Alain Thibault', 'Caroline Nadeau',
  'Patrick Lachance', 'Mélanie Cloutier', 'Daniel Savard', 'Véronique Paradis',
  'Marc Beaulieu', 'Annie Gosselin', 'Éric Langlois', 'Lucie Bérubé',
  'Hassan El Idrissi', 'Fatima Zahra Bennis', 'Mohammed Alaoui', 'Khadija Ouazzani',
  'Youssef Chraibi', 'Samira Bennani', 'Rachid Tazi', 'Amina El Fassi',
];

const paymentMethods = ['Espèces', 'Carte bancaire', 'Virement', 'Espèces', 'Espèces', 'Carte bancaire'];
const visitStatuses = ['accepté', 'accepté', 'accepté', 'refusé', 'absent', 'accepté', 'reporté', 'accepté'];
const donationAmounts = [10, 15, 20, 25, 30, 40, 50, 75, 100, 20, 25, 30, 50, 20, 10, 35, 45, 60, 80, 150];

function randomDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysAgo));
  d.setHours(8 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60), Math.floor(Math.random() * 60));
  return d.toISOString();
}

function randomEmail(name) {
  const clean = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, '').replace(/\s+/g, '.');
  return clean + '@gmail.com';
}

async function seedAddresses() {
  console.log('--- Seeding addresses ---');
  for (const collector of collectors) {
    const zoneAddresses = addressesByZone[collector.bureau_id];
    const sameZoneCollectors = collectors.filter(c => c.bureau_id === collector.bureau_id);
    const offset = sameZoneCollectors.indexOf(collector) * 10;
    const addressesToInsert = [];
    for (let i = 0; i < 20; i++) {
      const addr = zoneAddresses[(offset + i) % zoneAddresses.length];
      const latVar = (Math.random() - 0.5) * 0.001;
      const lngVar = (Math.random() - 0.5) * 0.001;
      const status = visitStatuses[Math.floor(Math.random() * visitStatuses.length)];
      addressesToInsert.push({
        address: addr.address,
        location_lat: String(parseFloat(addr.lat) + latVar),
        location_lng: String(parseFloat(addr.lng) + lngVar),
        status: status,
        collector_id: collector.user_id,
        ville: addr.ville,
        code_postal: addr.cp,
        count: status === 'accepté' ? Math.floor(Math.random() * 3) + 1 : 0,
        updated_at: randomDate(30),
      });
    }
    const { error } = await supabase.from('donor_addresses').insert(addressesToInsert);
    if (error) console.log('  Error for ' + collector.name + ':', error.message);
    else console.log('  20 addresses for ' + collector.name);
  }
}

async function seedDonations() {
  console.log('--- Seeding donations ---');
  for (const collector of collectors) {
    const numDonations = 15 + Math.floor(Math.random() * 11);
    const donationsToInsert = [];
    for (let i = 0; i < numDonations; i++) {
      const donorName = donorNames[Math.floor(Math.random() * donorNames.length)];
      const amount = donationAmounts[Math.floor(Math.random() * donationAmounts.length)];
      const method = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      const createdAt = randomDate(30);
      const zoneAddrs = addressesByZone[collector.bureau_id];
      const addr = zoneAddrs[Math.floor(Math.random() * zoneAddrs.length)];
      donationsToInsert.push({
        amount,
        donor_name: donorName,
        donor_email: randomEmail(donorName),
        payment_method: method,
        collector_id: collector.user_id,
        status: Math.random() > 0.1 ? 'completed' : 'pending',
        location_lat: parseFloat(addr.lat) + (Math.random() - 0.5) * 0.001,
        location_lng: parseFloat(addr.lng) + (Math.random() - 0.5) * 0.001,
        created_at: createdAt,
        updated_at: createdAt,
        wants_receipt: Math.random() > 0.6,
      });
    }
    const { error } = await supabase.from('donations').insert(donationsToInsert);
    if (error) console.log('  Error for ' + collector.name + ':', error.message);
    else console.log('  ' + numDonations + ' donations for ' + collector.name);
  }
}

async function seedCollectorLocations() {
  console.log('--- Seeding collector locations ---');
  for (const collector of collectors) {
    const zoneAddrs = addressesByZone[collector.bureau_id];
    const locationsToInsert = [];
    for (let i = 0; i < 10; i++) {
      const addr = zoneAddrs[Math.floor(Math.random() * zoneAddrs.length)];
      const d = new Date();
      d.setHours(8 + i, Math.floor(Math.random() * 60));
      locationsToInsert.push({
        collector_id: collector.user_id,
        latitude: String(parseFloat(addr.lat) + (Math.random() - 0.5) * 0.002),
        longitude: String(parseFloat(addr.lng) + (Math.random() - 0.5) * 0.002),
        status: 'active',
        timestamp: d.toISOString(),
      });
    }
    const { error } = await supabase.from('collector_locations').insert(locationsToInsert);
    if (error) console.log('  Error for ' + collector.name + ':', error.message);
    else console.log('  10 location pings for ' + collector.name);
  }
}

async function updateCollectorStats() {
  console.log('--- Updating collector stats ---');
  for (const collector of collectors) {
    const { data: donations } = await supabase
      .from('donations').select('amount')
      .eq('collector_id', collector.user_id).eq('status', 'completed');
    const totalCollected = donations ? donations.reduce((sum, d) => sum + (d.amount || 0), 0) : 0;
    const commission = (totalCollected * 0.35).toFixed(2);
    const { error } = await supabase.from('collectors').update({
      total_collected: totalCollected,
      commission: commission,
      wallet_balance: parseFloat(commission) * 0.6,
      hours_served: 40 + Math.random() * 200,
      rating: (4 + Math.random() * 0.9).toFixed(2),
      bonus_multiplier: (1 + Math.random() * 0.5).toFixed(2),
      caution: String(Math.floor(100 + Math.random() * 400)),
      capital: String(Math.floor(100 + Math.random() * 900)),
      courant: String((Math.random() * 500).toFixed(2)),
      epargne: String((Math.random() * 300).toFixed(2)),
    }).eq('id', collector.id);
    if (error) console.log('  Error for ' + collector.name + ':', error.message);
    else console.log('  Stats updated: ' + collector.name + ' - $' + totalCollected + ' collected');
  }
}

async function main() {
  console.log('=== Association Khouna Data Seed ===\n');
  await seedAddresses();
  console.log('');
  await seedDonations();
  console.log('');
  await seedCollectorLocations();
  console.log('');
  await updateCollectorStats();
  console.log('\n=== Done! ===');
  const { count: a } = await supabase.from('donor_addresses').select('id', { count: 'exact', head: true });
  const { count: d } = await supabase.from('donations').select('id', { count: 'exact', head: true });
  const { count: l } = await supabase.from('collector_locations').select('id', { count: 'exact', head: true });
  console.log('Addresses: ' + a + ' | Donations: ' + d + ' | Locations: ' + l);
}

main().catch(console.error);
