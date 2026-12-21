import React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Search } from "lucide-react";
import AddressManager from "@/components/addresses/address-manager";

const AddressesPage: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-[#262626]">
            {t('addresses.title', 'Address Management')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {t('addresses.subtitle', 'Manage all donor addresses and assign them to collectors')}
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link href="/addresses/postal-code-search">
            <Button className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              <span>{t('addresses.searchPostalCodes', 'Search Postal Codes')}</span>
            </Button>
          </Link>
        </div>
      </div>
      
      <Card>
        <CardContent className="p-0">
          <AddressManager />
        </CardContent>
      </Card>
    </div>
  );
};

export default AddressesPage;