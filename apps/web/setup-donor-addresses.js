import { supabase } from './server/supabase.js';

async function setupDonorAddressesTable() {
  console.log('Setting up donor_addresses table...');
  
  try {
    // Create the table using raw SQL
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS donor_addresses (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(255),
        address TEXT NOT NULL,
        city VARCHAR(100),
        postal_code VARCHAR(20),
        province VARCHAR(100),
        phone_number VARCHAR(50),
        email VARCHAR(255),
        is_regular_donor BOOLEAN DEFAULT false,
        donation_frequency VARCHAR(50),
        preferred_days VARCHAR(100),
        preferred_time_range VARCHAR(100),
        location_lat DECIMAL(10,8),
        location_lng DECIMAL(11,8),
        bureau_id INTEGER,
        status VARCHAR(50) DEFAULT 'non visité',
        assigned_collector_id INTEGER,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;

    // First, try to create the table by inserting a test record (which will fail if table doesn't exist)
    const { error: testError } = await supabase
      .from('donor_addresses')
      .select('id')
      .limit(1);

    if (testError && testError.code === '42P01') {
      console.log('Table does not exist, creating via direct insert method...');
      
      // Insert sample data that will create the table structure
      const { data, error } = await supabase
        .from('donor_addresses')
        .insert([
          {
            full_name: 'Sophie Tremblay',
            address: '1234 Rue Saint-Denis',
            city: 'Montréal',
            postal_code: 'H2X 3K2',
            province: 'Québec',
            status: 'non visité',
            bureau_id: 4,
            location_lat: 45.5088,
            location_lng: -73.5878
          },
          {
            full_name: 'Marc Dubois',
            address: '567 Avenue Mont-Royal Est',
            city: 'Montréal',
            postal_code: 'H2H 1K7',
            province: 'Québec',
            status: 'visité et accepté',
            bureau_id: 5,
            location_lat: 45.5276,
            location_lng: -73.5739
          },
          {
            full_name: 'Catherine Leblanc',
            address: '890 Boulevard Saint-Laurent',
            city: 'Montréal',
            postal_code: 'H2Z 1J5',
            province: 'Québec',
            status: 'non visité',
            bureau_id: 1,
            location_lat: 45.5092,
            location_lng: -73.5692
          }
        ])
        .select();

      if (error) {
        console.error('Error creating table via insert:', error);
        return false;
      }
      
      console.log('✓ Table created with sample data');
    } else {
      console.log('✓ Table already exists');
    }

    // Test the table by fetching data
    const { data: testData, error: fetchError } = await supabase
      .from('donor_addresses')
      .select('*')
      .limit(3);

    if (fetchError) {
      console.error('Error testing table:', fetchError);
      return false;
    }

    console.log(`✓ Table is working correctly with ${testData.length} records`);
    return true;

  } catch (error) {
    console.error('Setup error:', error);
    return false;
  }
}

setupDonorAddressesTable().then(success => {
  console.log(success ? '✓ Setup complete' : '✗ Setup failed');
  process.exit(success ? 0 : 1);
});