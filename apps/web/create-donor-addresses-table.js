import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createDonorAddressesTable() {
  console.log('Creating donor_addresses table...');
  
  const { data, error } = await supabase.rpc('exec_sql', {
    sql: `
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
      
      -- Add foreign key constraint if collectors table exists
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'collectors') THEN
          ALTER TABLE donor_addresses ADD CONSTRAINT fk_donor_addresses_collector 
          FOREIGN KEY (assigned_collector_id) REFERENCES collectors(id);
        END IF;
      END $$;
      
      -- Insert some sample data for testing
      INSERT INTO donor_addresses (full_name, address, city, postal_code, province, status, bureau_id, location_lat, location_lng) VALUES
      ('Sophie Tremblay', '1234 Rue Saint-Denis', 'Montréal', 'H2X 3K2', 'Québec', 'non visité', 4, 45.5088, -73.5878),
      ('Marc Dubois', '567 Avenue Mont-Royal Est', 'Montréal', 'H2H 1K7', 'Québec', 'visité et accepté', 5, 45.5276, -73.5739),
      ('Catherine Leblanc', '890 Boulevard Saint-Laurent', 'Montréal', 'H2Z 1J5', 'Québec', 'non visité', 1, 45.5092, -73.5692)
      ON CONFLICT DO NOTHING;
    `
  });

  if (error) {
    console.error('Error creating table:', error);
    return false;
  }
  
  console.log('Table created successfully!');
  return true;
}

createDonorAddressesTable().then(success => {
  if (success) {
    console.log('✓ donor_addresses table is ready');
  } else {
    console.log('✗ Failed to create table');
  }
  process.exit(success ? 0 : 1);
}).catch(err => {
  console.error('Script error:', err);
  process.exit(1);
});