import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { Upload, CheckCircle, AlertCircle, Clock, FileText } from "lucide-react";

interface ImportResult {
  success: boolean;
  imported: number;
  errors: {
    record: any;
    error: string;
  }[] | null;
}

const DonorCsvImport: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      if (selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        setError(null);
      } else {
        setFile(null);
        setError(t('import.errorFileType') || 'Please select a CSV file');
      }
    }
  };

  const simulateProgress = () => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prevProgress) => {
        if (prevProgress >= 95) {
          clearInterval(interval);
          return prevProgress;
        }
        return prevProgress + 5;
      });
    }, 200);
    return interval;
  };

  const handleUpload = async () => {
    if (!file) {
      setError(t('import.errorNoFile') || 'Please select a file to upload');
      return;
    }

    try {
      setIsUploading(true);
      setError(null);
      setResult(null);
      
      const progressInterval = simulateProgress();
      
      const formData = new FormData();
      formData.append('csv', file);

      const response = await apiRequest<ImportResult>('/api/import/donor-addresses', {
        method: 'POST',
        body: formData,
        // No Content-Type header, browser will set it with the boundary
      });

      clearInterval(progressInterval);
      setUploadProgress(100);
      
      if (response) {
        setResult(response);
        // Invalidate relevant queries
        queryClient.invalidateQueries({ queryKey: ['/api/donations'] });
      } else {
        setError(t('import.errorUploadFailed') || 'Upload failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setResult(null);
    setError(null);
    setUploadProgress(0);
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>{t('import.donorAddresses') || 'Import Donor Addresses'}</CardTitle>
        <CardDescription>
          {t('import.description') || 'Upload a CSV file containing donor information, including addresses.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!result && (
          <div className="grid gap-4">
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor="csv-file"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:bg-white/70 border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 mb-2 text-gray-500 dark:text-gray-400" />
                  <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                    {file ? file.name : t('import.dragDrop') || 'Click to select or drag and drop a CSV file'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">CSV (.csv)</p>
                </div>
                <Input
                  id="csv-file"
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>{t('import.error') || 'Error'}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {isUploading && (
              <div className="space-y-2">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2 text-primary animate-pulse" />
                  <p className="text-sm">{t('import.uploading') || 'Uploading and processing...'}</p>
                </div>
                <Progress value={uploadProgress} className="h-2 w-full" />
              </div>
            )}
          </div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Alert variant={result.errors && result.errors.length > 0 ? "warning" : "default"}>
              <CheckCircle className="h-4 w-4" />
              <AlertTitle>{t('import.importComplete') || 'Import Complete'}</AlertTitle>
              <AlertDescription>
                {t('import.successCount', { count: result.imported }) || 
                  `Successfully imported ${result.imported} records.`}
                
                {result.errors && result.errors.length > 0 && (
                  <div className="mt-2">
                    {t('import.errorCount', { count: result.errors.length }) || 
                      `${result.errors.length} records had errors and were not imported.`}
                  </div>
                )}
              </AlertDescription>
            </Alert>

            {result.errors && result.errors.length > 0 && (
              <div className="rounded-md border p-4">
                <h4 className="text-sm font-medium mb-2">{t('import.errorDetails') || 'Error Details'}</h4>
                <div className="text-sm max-h-40 overflow-y-auto">
                  {result.errors.slice(0, 5).map((err, index) => (
                    <div key={index} className="pb-2 mb-2 border-b border-gray-200 dark:border-gray-800">
                      <p className="text-red-500">{err.error}</p>
                      <pre className="text-xs mt-1 bg-gray-100 dark:bg-white/70 p-2 rounded overflow-x-auto">
                        {JSON.stringify(err.record, null, 2)}
                      </pre>
                    </div>
                  ))}
                  {result.errors.length > 5 && (
                    <p className="text-sm text-gray-500">
                      {t('import.moreErrors', { count: result.errors.length - 5 }) || 
                        `${result.errors.length - 5} more errors not shown`}
                    </p>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </CardContent>

      <CardFooter className="justify-end space-x-2">
        {result ? (
          <Button onClick={resetForm}>
            {t('import.importAnother') || 'Import Another File'}
          </Button>
        ) : (
          <Button 
            onClick={handleUpload} 
            disabled={!file || isUploading}
            className="flex items-center"
          >
            {isUploading ? (
              <>
                <span className="mr-2">{t('import.processing') || 'Processing...'}</span>
              </>
            ) : (
              <>
                <FileText className="mr-2 h-4 w-4" />
                <span>{t('import.uploadAndProcess') || 'Upload & Process'}</span>
              </>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default DonorCsvImport;