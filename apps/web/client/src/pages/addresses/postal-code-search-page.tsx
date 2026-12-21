import React from "react";
import PostalCodeSearch from "@/components/addresses/postal-code-search";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DonorCsvImport from "@/components/import/donor-csv-import";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ChevronLeft } from "lucide-react";

const PostalCodeSearchPage: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div>
            <div className="flex items-center mb-2">
              <Link href="/addresses">
                <Button variant="ghost" size="sm" className="p-0 mr-2 hover:bg-transparent">
                  <ChevronLeft className="h-5 w-5" />
                  <span className="ml-1">{t('common.back', 'Back')}</span>
                </Button>
              </Link>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-[#262626]">
              {t('addresses.import.title', 'Address Management')}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {t('addresses.import.subtitle', 'Search postal codes and import addresses')}
            </p>
          </div>
        </div>
        
        <Tabs defaultValue="postal-search" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="postal-search">
              {t('addresses.tabs.postalSearch', 'Postal Code Search')}
            </TabsTrigger>
            <TabsTrigger value="csv-import">
              {t('addresses.tabs.csvImport', 'CSV Import')}
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="postal-search">
            <PostalCodeSearch />
          </TabsContent>
          
          <TabsContent value="csv-import">
            <DonorCsvImport />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default PostalCodeSearchPage;