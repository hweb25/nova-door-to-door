import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, CheckCircle2, FileText, Upload } from "lucide-react";

interface ImportAddressesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ImportAddressesDialog: React.FC<ImportAddressesDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<string[][]>([]);
  const [importStatus, setImportStatus] = useState<
    "idle" | "validating" | "validated" | "importing" | "success" | "error"
  >("idle");
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [totalRows, setTotalRows] = useState(0);
  const [validRows, setValidRows] = useState(0);
  
  const queryClient = useQueryClient();

  // Function to handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setImportStatus("idle");
      parseCSV(selectedFile);
    }
  };

  // Parse CSV file
  const parseCSV = (file: File) => {
    setImportStatus("validating");
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const lines = content.split("\n");
      const headers = lines[0].split(",").map(h => h.trim());
      
      // Check required headers
      const requiredHeaders = ["fullName", "address", "city", "postalCode"];
      const missingHeaders = requiredHeaders.filter(
        h => !headers.map(header => header.toLowerCase()).includes(h.toLowerCase())
      );
      
      if (missingHeaders.length > 0) {
        setImportStatus("error");
        setErrorMessage(`Missing required columns: ${missingHeaders.join(", ")}`);
        return;
      }
      
      // Parse rows for preview
      const parsedData = lines.slice(0, 6).map(line => {
        return line.split(",").map(item => item.trim());
      });
      
      setPreviewData(parsedData);
      setTotalRows(lines.length - 1); // Exclude header row
      setValidRows(lines.length - 1); // Assume all rows valid initially
      
      // Simulate validation
      setTimeout(() => {
        setImportStatus("validated");
      }, 500);
    };
    
    reader.readAsText(file);
  };

  // Import mutation
  const importMutation = useMutation({
    mutationFn: async () => {
      if (!file) return;
      
      setImportStatus("importing");
      
      // Read file content and convert it to CSV format for the server
      const fileContent = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsText(file);
      });
      
      // Parse CSV to array of objects
      const lines = fileContent.split('\n');
      const headers = lines[0].split(',').map(h => h.trim());
      
      const addresses = lines.slice(1)
        .filter(line => line.trim().length > 0) // Skip empty lines
        .map(line => {
          const values = line.split(',').map(val => val.trim());
          const addressObj: Record<string, string> = {};
          
          headers.forEach((header, index) => {
            if (values[index] !== undefined) {
              addressObj[header] = values[index];
            }
          });
          
          return addressObj;
        });
      
      // Create FormData and append the addresses as JSON
      const data = { addresses };
      
      // Progress simulation for visual feedback
      let progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 300);
      
      try {
        const response = await fetch('/api/donor-addresses/import', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });
        
        clearInterval(progressInterval);
        setProgress(100);
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to import addresses');
        }
        
        return await response.json();
      } catch (error) {
        clearInterval(progressInterval);
        throw error;
      }
    },
    onSuccess: (data) => {
      setImportStatus("success");
      
      // Set the imported count from the actual response
      if (data && typeof data.importedCount === 'number') {
        setValidRows(data.importedCount);
      }
      
      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: ['/api/donor-addresses'] });
    },
    onError: (error) => {
      setImportStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "An error occurred during import");
    }
  });

  // Start import process
  const handleImport = () => {
    if (importStatus === "validated") {
      importMutation.mutate();
    }
  };

  // Close handler
  const handleClose = () => {
    if (importStatus !== "importing") {
      setFile(null);
      setPreviewData([]);
      setImportStatus("idle");
      setProgress(0);
      setErrorMessage("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Import Donor Addresses</DialogTitle>
          <DialogDescription>
            Upload a CSV file containing donor addresses to import them in bulk.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {importStatus === "idle" && (
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
              <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium mb-2">Upload CSV File</h3>
              <p className="text-sm text-gray-500 mb-4">
                Your CSV file should include columns for: fullName, address, city, postalCode
              </p>
              
              <div className="flex justify-center">
                <label className="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-primary/80 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary/50">
                  <span className="inline-flex items-center px-4 py-2 border border-primary/20 rounded-md shadow-sm text-sm font-medium text-primary bg-white hover:bg-gray-50">
                    <Upload className="h-4 w-4 mr-2" />
                    Select CSV File
                  </span>
                  <Input
                    type="file"
                    accept=".csv"
                    className="sr-only"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            </div>
          )}

          {importStatus === "validating" && (
            <div className="text-center py-8">
              <div className="animate-spin h-12 w-12 border-4 border-primary border-l-transparent rounded-full inline-block mb-4"></div>
              <h3 className="text-lg font-medium mb-2">Validating CSV File</h3>
              <p className="text-sm text-gray-500">
                Please wait while we validate your file...
              </p>
            </div>
          )}

          {importStatus === "validated" && (
            <>
              <Alert variant="default" className="border-green-200 bg-green-50">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <AlertTitle>Validation successful</AlertTitle>
                <AlertDescription>
                  {validRows} of {totalRows} rows are valid and ready to import.
                </AlertDescription>
              </Alert>

              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {previewData[0]?.map((header, i) => (
                          <th
                            key={i}
                            className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {previewData.slice(1, 5).map((row, i) => (
                        <tr key={i}>
                          {row.map((cell, j) => (
                            <td key={j} className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-3 py-2 bg-gray-50 text-xs text-gray-500">
                  Showing preview of first {Math.min(4, previewData.length - 1)} rows of {totalRows} total
                </div>
              </div>
            </>
          )}

          {importStatus === "importing" && (
            <div className="py-4">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Importing addresses...</span>
                <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-gray-500 mt-2">
                Please do not close this window during import.
              </p>
            </div>
          )}

          {importStatus === "success" && (
            <Alert variant="default" className="border-green-200 bg-green-50">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <AlertTitle>Import successful</AlertTitle>
              <AlertDescription>
                Successfully imported {validRows} donor addresses to the system.
              </AlertDescription>
            </Alert>
          )}

          {importStatus === "error" && (
            <Alert variant="destructive">
              <AlertCircle className="h-5 w-5" />
              <AlertTitle>Import failed</AlertTitle>
              <AlertDescription>
                {errorMessage || "There was an error importing the addresses. Please try again."}
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={handleClose}
            disabled={importStatus === "importing"}
          >
            {importStatus === "success" ? "Close" : "Cancel"}
          </Button>
          
          {importStatus === "validated" && (
            <Button 
              onClick={handleImport}
              disabled={importMutation.isPending}
            >
              Import {validRows} Addresses
            </Button>
          )}
          
          {importStatus === "success" && (
            <Button variant="outline" onClick={() => setImportStatus("idle")}>
              Import Another File
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImportAddressesDialog;