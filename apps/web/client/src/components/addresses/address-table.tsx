import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator 
} from "@/components/ui/dropdown-menu";
import { Edit, MoreHorizontal, Trash2, MapPin, UserPlus } from "lucide-react";
import { DonorAddress } from "@shared/schema";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

// Create a type that extends Badge variants with our custom variant
type BadgeVariant = "default" | "destructive" | "outline" | "secondary" | "success";

// Augment the Badge component props
declare module "@/components/ui/badge" {
  interface BadgeProps {
    variant?: BadgeVariant;
  }
}

interface AddressTableProps {
  filterStatus: string;
  onSelectAddresses: (ids: number[]) => void;
}

const AddressTable: React.FC<AddressTableProps> = ({ 
  filterStatus, 
  onSelectAddresses 
}) => {
  const { t } = useTranslation();
  const [selectedAddressIds, setSelectedAddressIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Define response type with pagination
  interface AddressResponse {
    addresses: DonorAddress[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }

  // Fetch addresses based on filter
  const { data, isLoading, refetch } = useQuery<AddressResponse>({
    queryKey: ['/api/donor-addresses', filterStatus, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      if (filterStatus === 'assigned') {
        params.append('assigned', 'true');
      } else if (filterStatus === 'unassigned') {
        params.append('assigned', 'false');
      } else if (filterStatus === 'inactive') {
        params.append('status', 'inactive');
      }
      
      if (searchQuery) {
        params.append('search', searchQuery);
      }
      
      const response = await fetch(`/api/donor-addresses?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch addresses');
      }
      
      const responseData = await response.json();
      return responseData;
    }
  });

  // Extract addresses from response
  const addresses = data?.addresses || [];
  
  // Refetch when search query changes
  React.useEffect(() => {
    // Use a debounce to avoid too many requests
    const handler = setTimeout(() => {
      refetch();
    }, 300);
    
    return () => clearTimeout(handler);
  }, [searchQuery, refetch]);

  // Toggle a single address selection
  const toggleAddressSelection = (addressId: number) => {
    setSelectedAddressIds(prev => {
      const newSelection = prev.includes(addressId)
        ? prev.filter(id => id !== addressId)
        : [...prev, addressId];
      
      // Notify parent component of selection change
      onSelectAddresses(newSelection);
      return newSelection;
    });
  };

  // Toggle selection of all addresses
  const toggleAllAddresses = () => {
    if (selectedAddressIds.length === addresses.length) {
      setSelectedAddressIds([]);
      onSelectAddresses([]);
    } else {
      const allIds = addresses.map((address: DonorAddress) => address.id);
      setSelectedAddressIds(allIds);
      onSelectAddresses(allIds);
    }
  };

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Determine if all addresses are selected
  const allAddressesSelected = 
    addresses.length > 0 && selectedAddressIds.length === addresses.length;

  if (isLoading) {
    return (
      <div className="py-8 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <div className="relative w-full max-w-sm">
          <Input
            placeholder={t('map.searchAddresses')}
            value={searchQuery}
            onChange={handleSearchChange}
            className="pl-8"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
        </div>
        <div>
          <span className="text-sm text-gray-500">
            {selectedAddressIds.length} of {addresses.length} selected
          </span>
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox 
                  checked={allAddressesSelected} 
                  onClick={toggleAllAddresses}
                  aria-label={t('map.addressManager')}
                />
              </TableHead>
              <TableHead className="font-medium">{t('map.address.name')}</TableHead>
              <TableHead className="font-medium">{t('map.address.address')}</TableHead>
              <TableHead className="font-medium">{t('map.address.city')}</TableHead>
              <TableHead className="font-medium">{t('map.address.status')}</TableHead>
              <TableHead className="font-medium">{t('map.address.agent')}</TableHead>
              <TableHead className="w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {addresses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  {t('map.noAddressesFound')}
                </TableCell>
              </TableRow>
            ) : (
              addresses.map((address: DonorAddress) => (
                <TableRow key={address.id}>
                  <TableCell>
                    <Checkbox 
                      checked={selectedAddressIds.includes(address.id)} 
                      onClick={() => toggleAddressSelection(address.id)}
                      aria-label={`Select address for ${address.fullName}`}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{address.fullName}</TableCell>
                  <TableCell>{address.address}</TableCell>
                  <TableCell>{address.city}</TableCell>
                  <TableCell>
                    <Badge variant={address.status === 'active' ? 'success' : 'secondary'}>
                      {address.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {address.assignedCollectorId ? (
                      <span className="text-sm">[Agent Name]</span>
                    ) : (
                      <Badge variant="outline">{t('map.filter.unassigned')}</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Edit className="h-4 w-4 mr-2" />
                          {t('map.address.edit')}
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <MapPin className="h-4 w-4 mr-2" />
                          {t('map.address.viewOnMap')}
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <UserPlus className="h-4 w-4 mr-2" />
                          {t('map.address.assign')}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="h-4 w-4 mr-2" />
                          {t('map.address.delete')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

// Add Search icon
function Search(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export default AddressTable;