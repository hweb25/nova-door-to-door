import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.DATABASE_URL.replace('postgresql://', 'https://').split('@')[1].split('/')[0];
const supabaseKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(`https://${supabaseUrl}`, supabaseKey);

// Status mappings based on your data
const statusUpdates = [
  // Visited and refused
  { address: '1802 Av Laurier E', status: 'visité et refusé' },
  { address: '1806 Av Laurier E', status: 'visité et refusé' },
  { address: '1808 Av Laurier E', status: 'visité et refusé' },
  { address: '1810 Av Laurier E', status: 'visité et refusé' },
  { address: '1812 Av Laurier E', status: 'visité et refusé' },
  { address: '1816 Av Laurier E', status: 'visité et refusé' },
  { address: '1818 Av Laurier E', status: 'visité et refusé' },
  { address: '1826 Av Laurier E', status: 'visité et refusé' },
  { address: '1832 Av Laurier E', status: 'visité et refusé' },
  { address: '1836 Av Laurier E', status: 'visité et refusé' },
  { address: '1844 Av Laurier E', status: 'visité et refusé' },
  { address: '1846 Av Laurier E', status: 'visité et refusé' },
  
  // Absent
  { address: '1804 Av Laurier E', status: 'absent' },
  { address: '1814 Av Laurier E', status: 'absent' },
  { address: '1822 Av Laurier E', status: 'absent' },
  { address: '1824 Av Laurier E', status: 'absent' },
  { address: '1828 Av Laurier E', status: 'absent' },
  { address: '1830 Av Laurier E', status: 'absent' },
  { address: '1834 Av Laurier E', status: 'absent' },
  { address: '1838 Av Laurier E', status: 'absent' },
  { address: '1840 Av Laurier E', status: 'absent' },
  
  // Visited and accepted
  { address: '1820 Av Laurier E', status: 'visité et accepté' },
  { address: '1842 Av Laurier E', status: 'visité et accepté' },
  { address: '1878 Av Laurier E', status: 'visité et accepté' },
  { address: '1884 Av Laurier E', status: 'visité et accepté' },
  { address: '1900 Av Laurier E', status: 'visité et accepté' },
  { address: '1904 Av Laurier E', status: 'visité et accepté' }
];

async function updateStatuses() {
  console.log('Updating address statuses...');
  
  for (const update of statusUpdates) {
    try {
      const { data, error } = await supabase
        .from('donor_addresses')
        .update({ status: update.status })
        .eq('address', update.address);
        
      if (error) {
        console.error(`Error updating ${update.address}:`, error);
      } else {
        console.log(`✓ Updated ${update.address} to ${update.status}`);
      }
    } catch (err) {
      console.error(`Exception updating ${update.address}:`, err);
    }
  }
  
  console.log('Status updates completed!');
}

updateStatuses();