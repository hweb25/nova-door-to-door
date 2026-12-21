import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import CollectorPaymentForm from "./collector-payment-form";
import PaymentHistoryTable from "./payment-history-table";
import DonorCsvImport from "@/components/import/donor-csv-import";
import { motion } from "framer-motion";
import { Receipt, History, Upload } from "lucide-react";

// Animation variants
const tabContentVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      type: "spring",
      stiffness: 300,
      damping: 25,
      duration: 0.3 
    } 
  },
  exit: { 
    opacity: 0, 
    y: -20, 
    transition: { 
      duration: 0.2 
    } 
  }
};

const AccountingDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("record-payment");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-[#262626]">
          {t('accounting.accountingDashboard') || "Accounting Dashboard"}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          {t('accounting.accountingDescription') || 
            "Manage collector payments and donor address imports"}
        </p>
      </header>

      <Tabs 
        defaultValue="record-payment" 
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="record-payment" className="flex items-center justify-center">
            <Receipt className="mr-2 h-4 w-4" />
            <span>{t('accounting.recordPayment') || "Record Payment"}</span>
          </TabsTrigger>
          <TabsTrigger value="payment-history" className="flex items-center justify-center">
            <History className="mr-2 h-4 w-4" />
            <span>{t('accounting.paymentHistory') || "Payment History"}</span>
          </TabsTrigger>
          <TabsTrigger value="import-addresses" className="flex items-center justify-center">
            <Upload className="mr-2 h-4 w-4" />
            <span>{t('accounting.importAddresses') || "Import Addresses"}</span>
          </TabsTrigger>
        </TabsList>

        <motion.div
          key={activeTab}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={tabContentVariants}
        >
          <TabsContent value="record-payment" className="mt-0">
            <CollectorPaymentForm />
            <Card>
              <CardHeader>
                <CardTitle>{t('accounting.recentPayments') || "Recent Payments"}</CardTitle>
                <CardDescription>
                  {t('accounting.recentPaymentsDescription') || "The most recent payments recorded in the system"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PaymentHistoryTable limit={5} showFilters={false} />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="payment-history" className="mt-0">
            <PaymentHistoryTable />
          </TabsContent>
          
          <TabsContent value="import-addresses" className="mt-0">
            <DonorCsvImport />
            <Card>
              <CardHeader>
                <CardTitle>{t('accounting.csvTemplate') || "CSV Template"}</CardTitle>
                <CardDescription>
                  {t('accounting.csvTemplateDescription') || 
                    "Use this template for importing donor addresses and information"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border overflow-hidden bg-gray-50 dark:bg-white/80 p-4">
                  <pre className="text-xs overflow-x-auto">
                    {`donorName,donorEmail,donorAddress,donorPhone,amount,collectorId,status,notes
"John Doe","john@example.com","123 Main St, Anytown, QC","555-123-4567","100.00","1","pending","First time donor"
"Jane Smith","jane@example.com","456 Oak Ave, Othertown, QC","555-987-6543","75.50","2","collected","Monthly donor"`}
                  </pre>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                  {t('accounting.csvTemplateInstructions') || 
                    "Download this template and fill in the donor information. All fields are required except notes. Save as a CSV file and upload using the form above."}
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </motion.div>
      </Tabs>
    </div>
  );
};

export default AccountingDashboard;