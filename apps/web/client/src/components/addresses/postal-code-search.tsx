import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { queryClient } from "@/lib/queryClient";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Check, Search, Loader2, Download, ExternalLink, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Form schema for postal code search
const formSchema = z.object({
  postalCode: z.string()
    .min(3, "Please enter at least 3 characters of a postal code")
    .max(7, "A postal code should be no more than 7 characters")
    .regex(/^[A-Za-z]\d[A-Za-z]( )?\d[A-Za-z]\d$|^[A-Za-z]\d[A-Za-z]$/, "Invalid postal code format")
});

type FormData = z.infer<typeof formSchema>;

interface Address {
  streetNumber: string;
  streetName: string;
  city: string;
  province: string;
  postalCode: string;
  fullAddress?: string;
}

interface SearchResult {
  addresses: Address[];
  source?: 'canada_post_api' | 'fallback_data';
}

const PostalCodeSearch: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [searchComplete, setSearchComplete] = useState(false);
  const [importComplete, setImportComplete] = useState(false);
  const [dataSource, setDataSource] = useState<'canada_post_api' | 'fallback_data' | null>(null);
  const [apiStatus, setApiStatus] = useState<'connected' | 'disconnected' | 'unknown'>('unknown');

  const postalCodeInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      postalCode: "",
    }
  });
  
  // Check API status
  useEffect(() => {
    // We'll determine this based on search results rather than a separate check
    if (dataSource === 'canada_post_api') {
      setApiStatus('connected');
    } else if (dataSource === 'fallback_data') {
      setApiStatus('disconnected');
    }
  }, [dataSource]);

  const handleSearch = (data: FormData) => {
    console.log("Searching for postal code:", data.postalCode);
    setSearchComplete(false);
    setImportComplete(false);
    setAddresses([]);
    setDataSource(null);
    setIsSearching(true);
    
    // Direct API call without any external dependencies
    fetch('/api/search-postal-code', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ postalCode: data.postalCode })
    })
    .then(response => response.json())
    .then((result: SearchResult) => {
      setIsSearching(false);
      
      // Set data source for status indicator
      if (result.source) {
        setDataSource(result.source);
      }
      
      if (result.addresses && result.addresses.length > 0) {
        setAddresses(result.addresses);
        setSearchComplete(true);
        
        // Show a toast if using fallback data
        if (result.source === 'fallback_data') {
          toast({
            title: "Using fallback address data",
            description: "The Canada Post API is currently unavailable. Using stored address data.",
            variant: "destructive"
          });
        }
      } else {
        toast({
          title: "No addresses found",
          description: "No addresses were found for the provided postal code.",
          variant: "destructive"
        });
      }
    })
    .catch(error => {
      setIsSearching(false);
      setDataSource('fallback_data'); // Assume fallback on error
      console.error("Error searching for postal code:", error);
      toast({
        title: "Search failed",
        description: "Failed to search for addresses. Please try again.",
        variant: "destructive"
      });
    });
  };

  const handleImportAll = () => {
    if (addresses.length === 0) {
      toast({
        title: "No addresses to import",
        description: "Please search for addresses first",
        variant: "destructive"
      });
      return;
    }
    
    setIsImporting(true);
    
    // Import all addresses directly
    fetch('/api/import-addresses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ addresses })
    })
    .then(response => response.json())
    .then(result => {
      setIsImporting(false);
      setImportComplete(true);
      
      toast({
        title: "Import successful",
        description: `Successfully imported ${addresses.length} addresses`,
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/donor-addresses'] });
    })
    .catch(error => {
      setIsImporting(false);
      console.error("Error importing addresses:", error);
      
      toast({
        title: "Import failed",
        description: "Failed to import addresses. Please try again.",
        variant: "destructive"
      });
    });
  };

  const resetForm = () => {
    form.reset();
    setAddresses([]);
    setSearchComplete(false);
    setImportComplete(false);
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Search Canada Post Addresses</CardTitle>
        <CardDescription>
          Enter a postal code to find addresses and import them into the system
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!searchComplete && (
          <Form {...form}>
            <Alert className="mb-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-900">
              <div className="flex items-center">
                <div className="h-2 w-2 rounded-full bg-green-500 mr-2"></div>
                <AlertTitle className="text-sm font-medium">Address Search Ready</AlertTitle>
              </div>
              <AlertDescription className="text-xs text-gray-500 dark:text-gray-400">
                Enter a postal code to search for addresses and import them directly into the system.
              </AlertDescription>
            </Alert>
            <form onSubmit={form.handleSubmit(handleSearch)} className="space-y-4">
              <FormField
                control={form.control}
                name="postalCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Postal Code</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          placeholder="e.g. H2X 1Z4" 
                          {...field} 
                          className="pl-8"
                          ref={postalCodeInputRef}
                          id="address-search"
                        />
                        <div className="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
                          <Search className="h-4 w-4 text-gray-400" />
                        </div>
                      </div>
                    </FormControl>
                    <FormDescription>
                      Enter a complete postal code (e.g. H2X 1Z4) or the first three characters (e.g. H2X)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="flex items-center"
                disabled={isSearching}
              >
                {isSearching ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    <span>Search Addresses</span>
                  </>
                )}
              </Button>
            </form>
          </Form>
        )}

        {searchComplete && addresses.length > 0 && !importComplete && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">Found {addresses.length} addresses</h3>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center">
                        {dataSource === 'canada_post_api' ? (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-700 dark:border-green-800 flex items-center gap-1">
                            <Check className="h-3 w-3" />
                            Canada Post API
                          </Badge>
                        ) : dataSource === 'fallback_data' ? (
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-700 dark:border-amber-800 flex items-center gap-1">
                            <Info className="h-3 w-3" />
                            Fallback Data
                          </Badge>
                        ) : null}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      {dataSource === 'canada_post_api' 
                        ? 'These addresses were provided by the Canada Post API' 
                        : 'Using local address data because the Canada Post API is unavailable'}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Button variant="outline" onClick={resetForm}>New Search</Button>
            </div>
            
            <div className="border rounded-md overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Address</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Postal Code</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {addresses.map((address, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {address.streetNumber} {address.streetName}
                      </TableCell>
                      <TableCell>
                        {address.city}, {address.province}
                      </TableCell>
                      <TableCell>
                        {address.postalCode}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">
                {addresses.length} addresses found
              </span>
              <Button
                onClick={handleImportAll}
                disabled={isImporting}
                className="flex items-center"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Importing...</span>
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    <span>Import All Addresses</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {importComplete && (
          <Alert variant="default" className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900">
            <Check className="h-5 w-5 text-green-600 dark:text-green-700" />
            <AlertTitle>Import successful</AlertTitle>
            <AlertDescription>
              Successfully imported {addresses.length} addresses. You can now view and manage them in the address manager.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter className="justify-end space-x-2">
        {importComplete && (
          <Button onClick={resetForm}>Search for More Addresses</Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default PostalCodeSearch;