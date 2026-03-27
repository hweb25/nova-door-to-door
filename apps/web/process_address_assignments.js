import fs from 'fs';

// Read the attached file data
const addressData = `1802 Av Laurier EMontréal, QC, H2H 1B2     refuse                                                                                                                                                                                          
1804 Av Laurier EMontréal, QC, H2H 1B2  abssent                                                                                                                                                                                         
1806 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1808 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1810 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1812 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1814 Av Laurier EMontréal, QC, H2H 1B2  abssent                                                                                                                                                                                         
1816 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1818 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1820 Av Laurier EMontréal, QC, H2H 1B2  accepter                                                                                                                                                                                                
1822 Av Laurier EMontréal, QC, H2H 1B2  abssent                                                                                                                                                                                         
1824 Av Laurier EMontréal, QC, H2H 1B2  abssent                                                                                                                                                                                         
1826 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1828 Av Laurier EMontréal, QC, H2H 1B2  abssent                                                                                                                                                                                         
1830 Av Laurier EMontréal, QC, H2H 1B2  abssent                                                                                                                                                                                         
1832 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1834 Av Laurier EMontréal, QC, H2H 1B2  abssent                                                                                                                                                                                         
1836 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1838 Av Laurier EMontréal, QC, H2H 1B2  abssent                                                                                                                                                                                         
1840 Av Laurier EMontréal, QC, H2H 1B2  abssent                                                                                                                                                                                         
1842 Av Laurier EMontréal, QC, H2H 1B2  accepter                                                                                                                                                                                                
1844 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1846 Av Laurier EMontréal, QC, H2H 1B2  refuse                                                                                                                                                                                          
1870 Av Laurier EMontréal, QC, H2H 1B4  refuse                                                                                                                                                                                          
1872 Av Laurier EMontréal, QC, H2H 1B4  abssent                                                                                                                                                                                         
1874 Av Laurier EMontréal, QC, H2H 1B4  abssent                                                                                                                                                                                         
1876 Av Laurier EMontréal, QC, H2H 1B4  abssent                                                                                                                                                                                         
1878 Av Laurier EMontréal, QC, H2H 1B4  accepter                                                                                                                                                                                                
1880 Av Laurier EMontréal, QC, H2H 1B4  abssent                                                                                                                                                                                         
1882 Av Laurier EMontréal, QC, H2H 1B4  abssent                                                                                                                                                                                         
1884 Av Laurier EMontréal, QC, H2H 1B4  accepter                                                                                                                                                                                                
1886 Av Laurier EMontréal, QC, H2H 1B4  abssent                                                                                                                                                                                         
1888 Av Laurier EMontréal, QC, H2H 1B4  abssent                                                                                                                                                                                         
1890 Av Laurier EMontréal, QC, H2H 1B4  refuse                                                                                                                                                                                          
1894 Av Laurier EMontréal, QC, H2H 1B4  abssent                                                                                                                                                                                         
1896 Av Laurier EMontréal, QC, H2H 1B4  refuse                                                                                                                                                                                          
1898 Av Laurier EMontréal, QC, H2H 1B4  abssent                                                                                                                                                                                         
1900 Av Laurier EMontréal, QC, H2H 1B4  accepter                                                                                                                                                                                                
1904 Av Laurier EMontréal, QC, H2H 1B4  accepter                                                                                                                                                                                                
1906 Av Laurier EMontréal, QC, H2H 1B4  refuse                                                                                                                                                                                          
1908 Av Laurier EMontréal, QC, H2H 1B4  refuse                                                                                                                                                                                          
1910 Av Laurier EMontréal, QC, H2H 1B4  refuse                                                                                                                                                                                          
1912 Av Laurier EMontréal, QC, H2H 1B4  abssent                                                                                                                                                                                         
1914 Av Laurier EMontréal, QC, H2H 1B4  refuse                                                                                                                                                                                          
1950 Av Laurier EMontréal, QC, H2H 1B6  refuse                                                                                                                                                                                          
1952 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1954 Av Laurier EMontréal, QC, H2H 1B6  refuse                                                                                                                                                                                          
1956 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1958 Av Laurier EMontréal, QC, H2H 1B6  refuse                                                                                                                                                                                          
1962 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1964 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1966 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1972 Av Laurier EMontréal, QC, H2H 1B6  refuse                                                                                                                                                                                          
1974 Av Laurier EMontréal, QC, H2H 1B6  refuse                                                                                                                                                                                          
1976 Av Laurier EMontréal, QC, H2H 1B6  refuse                                                                                                                                                                                          
1978 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1980 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1982 Av Laurier EMontréal, QC, H2H 1B6  refuse                                                                                                                                                                                          
1984 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1988 Av Laurier EMontréal, QC, H2H 1B6  accepter                                                                                                                                                                                                
1990 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1992 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1994 Av Laurier EMontréal, QC, H2H 1B6  abssent                                                                                                                                                                                         
1996 Av Laurier EMontréal, QC, H2H 1B6  refuse                                                                                                                                                                                          
2000 Av Laurier EMontréal, QC, H2H 1B7  refuse                                                                                                                                                                                          
2002 Av Laurier EMontréal, QC, H2H 1B7  abssent                                                                                                                                                                                         
2006 Av Laurier EMontréal, QC, H2H 1B7  refuse                                                                                                                                                                                          
2008 Av Laurier EMontréal, QC, H2H 1B7  refuse                                                                                                                                                                                          
2010 Av Laurier EMontréal, QC, H2H 1B7  refuse                                                                                                                                                                                          
2012 Av Laurier EMontréal, QC, H2H 1B7  refuse                                                                                                                                                                                          
2016 Av Laurier EMontréal, QC, H2H 1B7  abssent                                                                                                                                                                                         
2018 Av Laurier EMontréal, QC, H2H 1B7  abssent                                                                                                                                                                                         
2020 Av Laurier EMontréal, QC, H2H 1B7  abssent                                                                                                                                                                                         
2022 Av Laurier EMontréal, QC, H2H 1B7  refuse                                                                                                                                                                                          
2024 Av Laurier EMontréal, QC, H2H 1B7  accepter                                                                                                                                                                                                
2026 Av Laurier EMontréal, QC, H2H 1B7  refuse                                                                                                                                                                                          
2028 Av Laurier EMontréal, QC, H2H 1B7  refuse                                                                                                                                                                                          
2030 Av Laurier EMontréal, QC, H2H 1B7  abssent                                                                                                                                                                                         
2032 Av Laurier EMontréal, QC, H2H 1B7  abssent                                                                                                                                                                                         
2034 Av Laurier EMontréal, QC, H2H 1B7  abssent                                                                                                                                                                                         
2040 Av Laurier EMontréal, QC, H2H 1B7  refuse                                                                                                                                                                                          
2050 Av Laurier EMontréal, QC, H2H 1B7  refuse                                                                                                                                                                                          
2100 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2102 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
2104 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
2104A Av Laurier EMontréal, QC, H2H 1B9 refuse                                                                                                                                                                                          
2106 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
2108 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
2108A Av Laurier EMontréal, QC, H2H 1B9 abssent                                                                                                                                                                                         
2110 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
1-2112 Av Laurier EMontréal, QC, H2H 1B9        refuse                                                                                                                                                                                          
2-2112 Av Laurier EMontréal, QC, H2H 1B9        refuse                                                                                                                                                                                          
2114 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2116 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
2116A Av Laurier EMontréal, QC, H2H 1B9 abssent                                                                                                                                                                                         
2118 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
2120 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2122 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2122A Av Laurier EMontréal, QC, H2H 1B9 refuse                                                                                                                                                                                          
2124 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2126 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
2128 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
2128A Av Laurier EMontréal, QC, H2H 1B9 abssent                                                                                                                                                                                         
2130 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
2132 Av Laurier EMontréal, QC, H2H 1B9  accepter                                                                                                                                                                                                
A-2132 Av Laurier EMontréal, QC, H2H 1B9        refuse                                                                                                                                                                                          
2132B Av Laurier EMontréal, QC, H2H 1B9 refuse                                                                                                                                                                                          
2134 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2136 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2138 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2140 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2142 Av Laurier EMontréal, QC, H2H 1B9  abssent                                                                                                                                                                                         
2144 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2146 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2148 Av Laurier EMontréal, QC, H2H 1B9  refuse                                                                                                                                                                                          
2150 Av Laurier EMontréal, QC, H2H 1C2  refuse                                                                                                                                                                                          
2152 Av Laurier EMontréal, QC, H2H 1C2  abssent                                                                                                                                                                                         
2154 Av Laurier EMontréal, QC, H2H 1C2  abssent                                                                                                                                                                                         
2156 Av Laurier EMontréal, QC, H2H 1C2  refuse                                                                                                                                                                                          
2156A Av Laurier EMontréal, QC, H2H 1C2 abssent                                                                                                                                                                                         
2156B Av Laurier EMontréal, QC, H2H 1C2 refuse                                                                                                                                                                                          
2158 Av Laurier EMontréal, QC, H2H 1C2  abssent                                                                                                                                                                                         
2160 Av Laurier EMontréal, QC, H2H 1C2  refuse                                                                                                                                                                                          
2162 Av Laurier EMontréal, QC, H2H 1C2  abssent                                                                                                                                                                                         
2164 Av Laurier EMontréal, QC, H2H 1C2  refuse                                                                                                                                                                                          
2164A Av Laurier EMontréal, QC, H2H 1C2 abssent                                                                                                                                                                                         
2166 Av Laurier EMontréal, QC, H2H 1C2  refuse                                                                                                                                                                                          
2168 Av Laurier EMontréal, QC, H2H 1C2  refuse                                                                                                                                                                                          
2170 Av Laurier EMontréal, QC, H2H 1C2  abssent                                                                                                                                                                                         
2172 Av Laurier EMontréal, QC, H2H 1C2  refuse                                                                                                                                                                                          
2172A Av Laurier EMontréal, QC, H2H 1C2 accepter                                                                                                                                                                                                
2174 Av Laurier EMontréal, QC, H2H 1C2  abssent                                                                                                                                                                                         
2190 Av Laurier EMontréal, QC, H2H 1C2  refuse                                                                                                                                                                                          
1-2190 Av Laurier EMontréal, QC, H2H 1C2        abssent                                                                                                                                                                                         
2-2190 Av Laurier EMontréal, QC, H2H 1C2        refuse                                                                                                                                                                                          
3-2190 Av Laurier EMontréal, QC, H2H 1C2        abssent                                                                                                                                                                                         
4-2190 Av Laurier EMontréal, QC, H2H 1C2        abssent                                                                                                                                                                                         
5-2190 Av Laurier EMontréal, QC, H2H 1C2        abssent                                                                                                                                                                                         
6-2190 Av Laurier EMontréal, QC, H2H 1C2        abssent                                                                                                                                                                                         
2157 Av Laurier EMontréal, QC, H2H 1C3  abssent                                                                                                                                                                                         
2159 Av Laurier EMontréal, QC, H2H 1C3  abssent                                                                                                                                                                                         
2161 Av Laurier EMontréal, QC, H2H 1C3  abssent                                                                                                                                                                                         
2163 Av Laurier EMontréal, QC, H2H 1C3  accepter                                                                                                                                                                                                
2165 Av Laurier EMontréal, QC, H2H 1C3  accepter                                                                                                                                                                                                
2167 Av Laurier EMontréal, QC, H2H 1C3  refuse                                                                                                                                                                                          
2169 Av Laurier EMontréal, QC, H2H 1C3  abssent                                                                                                                                                                                         
2171 Av Laurier EMontréal, QC, H2H 1C3  refuse                                                                                                                                                                                          
2175 Av Laurier EMontréal, QC, H2H 1C3  refuse                                                                                                                                                                                          
2179 Av Laurier EMontréal, QC, H2H 1C3  refuse                                                                                                                                                                                          
2181 Av Laurier EMontréal, QC, H2H 1C3  abssent                                                                                                                                                                                         
2107 Av Laurier EMontréal, QC, H2H 1C1                                                                                                                                                                                                  
2109 Av Laurier EMontréal, QC, H2H 1C1                                                                                                                                                                                                  
2111 Av Laurier EMontréal, QC, H2H 1C1                                                                                                                                                                                                  
2113 Av Laurier EMontréal, QC, H2H 1C1                                                                                                                                                                                                  
2115 Av Laurier EMontréal, QC, H2H 1C1                                                                                                                                                                                                  
2117 Av Laurier EMontréal, QC, H2H 1C1                                                                                                                                                                                                  
2119 Av Laurier EMontréal, QC, H2H 1C1                                                                                                                                                                                                  
2121 Av Laurier EMontréal, QC, H2H 1C1                                                                                                                                                                                                  
2123 Av Laurier EMontréal, QC, H2H 1C1                                                                                                                                                                                                  
2125 Av Laurier EMontréal, QC, H2H 1C1  refuse                                                                                                                                                                                          
2127 Av Laurier EMontréal, QC, H2H 1C1  abssent                                                                                                                                                                                         
2127A Av Laurier EMontréal, QC, H2H 1C1 accepter                                                                                                                                                                                                
2127B Av Laurier EMontréal, QC, H2H 1C1 abssent                                                                                                                                                                                         
2129 Av Laurier EMontréal, QC, H2H 1C1  abssent                                                                                                                                                                                         
2131 Av Laurier EMontréal, QC, H2H 1C1  abssent                                                                                                                                                                                         
2133 Av Laurier EMontréal, QC, H2H 1C1  abssent                                                                                                                                                                                         
2133A Av Laurier EMontréal, QC, H2H 1C1 abssent                                                                                                                                                                                         
2135 Av Laurier EMontréal, QC, H2H 1C1  abssent                                                                                                                                                                                         
2137 Av Laurier EMontréal, QC, H2H 1C1  abssent                                                                                                                                                                                         
2139 Av Laurier EMontréal, QC, H2H 1C1  abssent                                                                                                                                                                                         
2139A Av Laurier EMontréal, QC, H2H 1C1 abssent                                                                                                                                                                                         
2141 Av Laurier EMontréal, QC, H2H 1C1  abssent                                                                                                                                                                                         
2143 Av Laurier EMontréal, QC, H2H 1C1  refuse                                                                                                                                                                                          
2143A Av Laurier EMontréal, QC, H2H 1C1 refuse                                                                                                                                                                                          
2145 Av Laurier EMontréal, QC, H2H 1C1  abssent                                                                                                                                                                                         
2149 Av Laurier EMontréal, QC, H2H 1C1  refuse`;

// Parse the data
const lines = addressData.trim().split('\n');
const addresses = [];

lines.forEach(line => {
  // Split by tab and clean up whitespace
  const parts = line.split('\t').map(part => part.trim());
  const fullAddress = parts[0];
  const status = parts[1] || ''; // Empty if no status (not visited yet)
  
  // Extract address components
  const addressMatch = fullAddress.match(/^(.+?)\s+(.+?),\s*(.+?),\s*(.+?)$/);
  if (!addressMatch) return; // Skip invalid formats
  
  const streetNumber = addressMatch[1];
  const streetName = addressMatch[2];
  const city = addressMatch[3];
  const postalCode = addressMatch[4];
  
  const cleanAddress = `${streetNumber} ${streetName}`;
  
  // Set status based on the data
  let finalStatus;
  if (!status || status.trim() === '') {
    finalStatus = 'assigné à collecteur 47'; // Not visited yet, but assigned
  } else {
    // Map statuses to our system
    switch(status.toLowerCase().trim()) {
      case 'accepter':
        finalStatus = 'visité et accepté';
        break;
      case 'refuse':
        finalStatus = 'visité et refusé';
        break;
      case 'abssent':
      case 'absent':
        finalStatus = 'absent';
        break;
      default:
        finalStatus = 'assigné à collecteur 47';
    }
  }
  
  addresses.push({
    address: cleanAddress,
    city: city,
    postalCode: postalCode,
    status: finalStatus,
    fullName: `Donateur - ${cleanAddress}`
  });
});

console.log(`Processed ${addresses.length} addresses`);
console.log('Sample addresses:', addresses.slice(0, 5));

// Save to JSON for the API call
fs.writeFileSync('addresses_to_assign.json', JSON.stringify(addresses, null, 2));