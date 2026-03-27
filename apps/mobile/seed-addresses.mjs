import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

async function getNextId(table) {
  const { data } = await supabase.from(table).select('id').order('id', { ascending: false }).limit(1);
  return (data && data.length > 0) ? data[0].id + 1 : 1;
}

async function seed() {
  console.log('🏠 Adding bureau_id column and seeding addresses...\n');

  // Step 1: Try to add bureau_id column via RPC or direct insert
  // Since we can't run ALTER TABLE via anon key, let's check if the column already exists
  const { data: testAddr, error: testErr } = await supabase
    .from('donor_addresses')
    .select('bureau_id')
    .limit(1);

  if (testErr && testErr.message.includes('bureau_id')) {
    console.log('⚠️  bureau_id column does NOT exist in donor_addresses.');
    console.log('   You need to run this SQL in Supabase Dashboard > SQL Editor:\n');
    console.log('   ALTER TABLE public.donor_addresses ADD COLUMN bureau_id bigint;');
    console.log('   ALTER TABLE public.donor_addresses ADD COLUMN full_name text;\n');
    console.log('   After running the SQL, run this script again.\n');

    // For now, insert addresses WITHOUT bureau_id and update the mobile app query
    console.log('📝 Inserting addresses WITHOUT bureau_id for now...\n');
    await insertAddressesWithoutBureau();
  } else {
    console.log('✅ bureau_id column exists! Inserting addresses WITH bureau_id...\n');
    await insertAddressesWithBureau();
  }
}

async function insertAddressesWithBureau() {
  const { data: existing } = await supabase.from('donor_addresses').select('id');
  if (existing && existing.length >= 15) {
    console.log(`  ℹ️ ${existing.length} addresses already exist, updating bureau_id...`);
    // Update existing addresses with bureau_id if null
    const { data: allAddr } = await supabase.from('donor_addresses').select('id, bureau_id');
    for (const addr of (allAddr || [])) {
      if (!addr.bureau_id) {
        await supabase.from('donor_addresses').update({ bureau_id: rand(1, 3) }).eq('id', addr.id);
      }
    }
    console.log('  ✅ Bureau IDs assigned to existing addresses');
    return;
  }

  let nextId = await getNextId('donor_addresses');
  const { data: collectors } = await supabase.from('collectors').select('id');
  const collectorIds = (collectors || []).map(c => c.id);

  const addresses = getAddressList();
  const statuses = ['non visité', 'non visité', 'non visité', 'visité et accepté', 'visité et refusé', 'visité absent'];

  for (const addr of addresses) {
    const daysAgoDate = new Date();
    daysAgoDate.setDate(daysAgoDate.getDate() - rand(0, 30));

    const data = {
      id: nextId,
      address: addr.address,
      full_name: addr.full_name,
      location_lat: addr.lat,
      location_lng: addr.lng,
      ville: addr.ville,
      code_postal: addr.code_postal,
      bureau_id: addr.bureau_id,
      status: statuses[rand(0, statuses.length - 1)],
      collector_id: collectorIds.length > 0 ? collectorIds[rand(0, collectorIds.length - 1)] : null,
      count: rand(0, 5),
      updated_at: daysAgoDate.toISOString(),
    };

    const { error } = await supabase.from('donor_addresses').insert(data);
    if (error) {
      console.error(`  ❌ ${addr.address}:`, error.message);
    } else {
      console.log(`  ✅ ${addr.full_name} - ${addr.address}`);
      nextId++;
    }
  }
}

async function insertAddressesWithoutBureau() {
  const { data: existing } = await supabase.from('donor_addresses').select('id');
  if (existing && existing.length >= 15) {
    console.log(`  ℹ️ ${existing.length} addresses already exist`);
    return;
  }

  let nextId = await getNextId('donor_addresses');
  const { data: collectors } = await supabase.from('collectors').select('id');
  const collectorIds = (collectors || []).map(c => c.id);

  const addresses = getAddressList();
  const statuses = ['non visité', 'non visité', 'non visité', 'visité et accepté', 'visité et refusé', 'visité absent'];

  for (const addr of addresses) {
    const daysAgoDate = new Date();
    daysAgoDate.setDate(daysAgoDate.getDate() - rand(0, 30));

    const data = {
      id: nextId,
      address: addr.address,
      location_lat: addr.lat,
      location_lng: addr.lng,
      ville: addr.ville,
      code_postal: addr.code_postal,
      status: statuses[rand(0, statuses.length - 1)],
      collector_id: collectorIds.length > 0 ? collectorIds[rand(0, collectorIds.length - 1)] : null,
      count: rand(0, 5),
      updated_at: daysAgoDate.toISOString(),
    };

    const { error } = await supabase.from('donor_addresses').insert(data);
    if (error) {
      console.error(`  ❌ ${addr.address}:`, error.message);
    } else {
      console.log(`  ✅ ${addr.full_name} - ${addr.address}`);
      nextId++;
    }
  }
}

function getAddressList() {
  return [
    // Bureau 1 - Molenbeek
    { full_name: 'Hassan El Mansouri', address: '23 Rue de Ribaucourt, 1080 Molenbeek', lat: '50.8563', lng: '4.3387', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
    { full_name: 'Catherine Peeters', address: '45 Chaussée de Gand, 1080 Molenbeek', lat: '50.8545', lng: '4.3312', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
    { full_name: 'Ahmed Benali', address: '12 Rue Piers, 1080 Molenbeek', lat: '50.8530', lng: '4.3350', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
    { full_name: 'Marie-Thérèse Janssens', address: '67 Boulevard Léopold II, 1080 Molenbeek', lat: '50.8572', lng: '4.3401', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
    { full_name: 'Rachid Bouazza', address: '8 Rue de la Borne, 1080 Molenbeek', lat: '50.8555', lng: '4.3365', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
    { full_name: 'Sophie Van der Berg', address: '34 Rue de Manchester, 1080 Molenbeek', lat: '50.8520', lng: '4.3290', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
    { full_name: 'Khalid Amrani', address: '91 Rue Heyvaert, 1080 Molenbeek', lat: '50.8490', lng: '4.3340', ville: 'Molenbeek', code_postal: '1080', bureau_id: 1 },
    // Bureau 2 - Saint-Josse
    { full_name: 'Isabelle Fontaine', address: '15 Rue de la Loi, 1210 Saint-Josse', lat: '50.8510', lng: '4.3720', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
    { full_name: 'Mohammed Tazi', address: '28 Chaussée de Louvain, 1210 Saint-Josse', lat: '50.8540', lng: '4.3750', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
    { full_name: 'Nathalie Lemaire', address: '52 Rue de la Limite, 1210 Saint-Josse', lat: '50.8555', lng: '4.3700', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
    { full_name: 'Youssef Bennani', address: '7 Place Saint-Josse, 1210 Saint-Josse', lat: '50.8530', lng: '4.3710', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
    { full_name: 'Anne-Marie Claessens', address: '41 Rue Traversière, 1210 Saint-Josse', lat: '50.8545', lng: '4.3730', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
    { full_name: 'Samir Lahlou', address: '19 Rue de la Charité, 1210 Saint-Josse', lat: '50.8520', lng: '4.3680', ville: 'Saint-Josse', code_postal: '1210', bureau_id: 2 },
    // Bureau 3 - Anderlecht
    { full_name: 'Françoise Delcourt', address: '33 Rue Wayez, 1070 Anderlecht', lat: '50.8370', lng: '4.3200', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
    { full_name: 'Mustapha Berrada', address: '56 Chaussée de Mons, 1070 Anderlecht', lat: '50.8340', lng: '4.3150', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
    { full_name: 'Christine Wouters', address: '14 Rue Vétérinaire, 1070 Anderlecht', lat: '50.8390', lng: '4.3230', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
    { full_name: 'Abdel Kader Hamidi', address: '72 Boulevard Sylvain Dupuis, 1070 Anderlecht', lat: '50.8350', lng: '4.3100', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
    { full_name: 'Sylvie Vandenberghe', address: '9 Rue de la Procession, 1070 Anderlecht', lat: '50.8400', lng: '4.3250', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
    { full_name: 'Fatna Ouazzani', address: '48 Rue Eloy, 1070 Anderlecht', lat: '50.8380', lng: '4.3180', ville: 'Anderlecht', code_postal: '1070', bureau_id: 3 },
  ];
}

seed().catch(err => {
  console.error('💥 Fatal:', err);
  process.exit(1);
});
