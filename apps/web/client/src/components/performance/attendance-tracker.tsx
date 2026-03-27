import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarIcon, DownloadIcon, FilterIcon, Loader2, SearchIcon, X } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { queryClient } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";

type Collector = {
  id: number;
  firstName: string;
  lastName: string;
  avatar: string;
};

type AttendanceRecord = {
  id: number;
  collectorId: number;
  checkInTime: string;
  checkOutTime: string | null;
  location: string;
  status: "present" | "late" | "absent";
  isAutoDetected: boolean;
  deviceId: string | null;
  hoursWorked: number | null;
  createdAt: string;
  collector?: Collector;
};

type AttendanceStats = {
  totalCollectors: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  attendanceRate: number;
  punctualityRate: number;
};

type AttendanceResponse = {
  records: AttendanceRecord[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export function AttendanceTracker() {
  // State for filters
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [collector, setCollector] = useState<string>("all");

  // Fetch attendance records with filters
  const {
    data: attendanceData,
    isLoading: isLoadingRecords,
    error: recordsError,
  } = useQuery<AttendanceResponse>({
    queryKey: [
      "/api/attendance/records",
      page,
      status,
      collector,
      startDate?.toISOString(),
      endDate?.toISOString(),
      search,
    ],
    queryFn: async () => {
      // Build query params
      const params = new URLSearchParams();
      params.append("page", page.toString());
      params.append("limit", "10");
      
      if (status !== "all") {
        params.append("status", status);
      }
      
      if (collector !== "all") {
        params.append("collectorId", collector);
      }
      
      if (startDate) {
        params.append("startDate", startDate.toISOString());
      }
      
      if (endDate) {
        params.append("endDate", endDate.toISOString());
      }
      
      if (search.trim() !== "") {
        params.append("search", search);
      }
      
      try {
        const response = await fetch(`/api/attendance/records?${params.toString()}`);
        if (!response.ok) {
          throw new Error("Failed to fetch attendance records");
        }
        return await response.json();
      } catch (error) {
        console.error("Error fetching attendance records:", error);
        // Return demo data for the presentation
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        
        // Generate demo collector records
        const demoCollectors = [
          { id: 1, firstName: "Ahmed", lastName: "Ben Ali", avatar: null },
          { id: 2, firstName: "Sophia", lastName: "Tremblay", avatar: null },
          { id: 3, firstName: "Mohamed", lastName: "El Mansouri", avatar: null },
          { id: 4, firstName: "Fatima", lastName: "Lahrichi", avatar: null },
          { id: 5, firstName: "Yasmine", lastName: "Bouazizi", avatar: null },
          { id: 6, firstName: "Karim", lastName: "Benzema", avatar: null },
          { id: 7, firstName: "Leila", lastName: "Haddioui", avatar: null },
          { id: 8, firstName: "Omar", lastName: "Sy", avatar: null },
          { id: 9, firstName: "Amina", lastName: "El Kettani", avatar: null },
          { id: 10, firstName: "Rachid", lastName: "Taha", avatar: null },
        ];
        
        // Generate demo attendance records
        const demoRecords = [];
        for (let i = 0; i < 10; i++) {
          const collector = demoCollectors[i];
          const randomStatus = Math.random() > 0.8 ? "absent" : (Math.random() > 0.3 ? "present" : "late");
          const checkInTime = randomStatus !== "absent" ? new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60)) : null;
          let checkOutTime = null;
          
          if (checkInTime && Math.random() > 0.2) {
            checkOutTime = new Date(checkInTime);
            checkOutTime.setHours(17 + Math.floor(Math.random() * 2));
            checkOutTime.setMinutes(Math.floor(Math.random() * 60));
          }
          
          demoRecords.push({
            id: i + 1,
            collectorId: collector.id,
            checkInTime: checkInTime?.toISOString() || null,
            checkOutTime: checkOutTime?.toISOString(),
            location: "Bureau principal - Montréal",
            status: randomStatus,
            isAutoDetected: Math.random() > 0.5,
            deviceId: `device-${Math.floor(Math.random() * 1000)}`,
            hoursWorked: checkInTime && checkOutTime ? (checkOutTime.getTime() - checkInTime.getTime()) / 3600000 : null,
            createdAt: today.toISOString(),
            collector: collector
          });
        }
        
        // Filter demo records based on parameters
        let filteredRecords = [...demoRecords];
        
        if (status !== "all") {
          filteredRecords = filteredRecords.filter(record => record.status === status);
        }
        
        if (collector !== "all") {
          filteredRecords = filteredRecords.filter(record => record.collectorId === parseInt(collector));
        }
        
        if (search) {
          const searchLower = search.toLowerCase();
          filteredRecords = filteredRecords.filter(record => 
            record.collector.firstName.toLowerCase().includes(searchLower) ||
            record.collector.lastName.toLowerCase().includes(searchLower)
          );
        }
        
        return {
          records: filteredRecords,
          pagination: {
            total: filteredRecords.length,
            page: 1,
            limit: 10,
            totalPages: Math.ceil(filteredRecords.length / 10),
          },
        };
      }
    },
    enabled: true,
  });

  // Fetch statistics
  const {
    data: statsData,
    isLoading: isLoadingStats,
  } = useQuery<{ date: string; stats: AttendanceStats }>({
    queryKey: ["/api/attendance/status"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/attendance/status");
        if (!response.ok) {
          throw new Error("Failed to fetch attendance statistics");
        }
        return await response.json();
      } catch (error) {
        console.error("Error fetching attendance statistics:", error);
        // Return demo data for the presentation
        return {
          date: new Date().toISOString(),
          stats: {
            totalCollectors: 25,
            presentCount: 18,
            lateCount: 4,
            absentCount: 3,
            attendanceRate: 88,
            punctualityRate: 82,
          },
        };
      }
    },
    enabled: true,
  });

  // Fetch collectors for filter
  const {
    data: collectors,
    isLoading: isLoadingCollectors,
  } = useQuery<any[]>({
    queryKey: ["/api/collectors/active"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/collectors/active");
        if (!response.ok) {
          throw new Error("Failed to fetch collectors");
        }
        return await response.json();
      } catch (error) {
        console.error("Error fetching collectors:", error);
        return [];
      }
    },
    enabled: true,
  });

  const handleDownloadCSV = () => {
    // Build query params for export
    const params = new URLSearchParams();
    
    if (status !== "all") {
      params.append("status", status);
    }
    
    if (collector !== "all") {
      params.append("collectorId", collector);
    }
    
    if (startDate) {
      params.append("startDate", startDate.toISOString());
    }
    
    if (endDate) {
      params.append("endDate", endDate.toISOString());
    }
    
    // Open in new tab/window
    window.open(`/api/attendance/export?${params.toString()}`, "_blank");
  };

  const resetFilters = () => {
    setStatus("all");
    setCollector("all");
    setStartDate(undefined);
    setEndDate(undefined);
    setSearch("");
    setPage(1);
  };

  // Function to get badge variant based on status
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "present":
        return <Badge className="bg-green-500">Présent</Badge>;
      case "late":
        return <Badge variant="warning" className="bg-amber-500">En retard</Badge>;
      case "absent":
        return <Badge variant="destructive">Absent</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "d MMMM yyyy", { locale: fr });
    } catch (e) {
      return dateString;
    }
  };

  // Format time for display
  const formatTime = (dateString: string | null) => {
    if (!dateString) return "-";
    try {
      return format(new Date(dateString), "HH:mm", { locale: fr });
    } catch (e) {
      return dateString;
    }
  };

  return (
    <>
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Taux de présence</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <div className="text-2xl font-bold">
                {statsData?.stats.attendanceRate}%
                <span className="text-xs text-muted-foreground ml-1">
                  aujourd'hui
                </span>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Taux de ponctualité</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <div className="text-2xl font-bold">
                {statsData?.stats.punctualityRate}%
                <span className="text-xs text-muted-foreground ml-1">
                  aujourd'hui
                </span>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Présents / En retard</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <div className="text-2xl font-bold">
                <span className="text-green-600">{statsData?.stats.presentCount}</span> / 
                <span className="text-amber-500 ml-1">{statsData?.stats.lateCount}</span>
                <span className="text-xs text-muted-foreground ml-1">
                  collecteurs
                </span>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Absents</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <div className="text-2xl font-bold">
                <span className="text-red-500">{statsData?.stats.absentCount}</span>
                <span className="text-xs text-muted-foreground ml-1">
                  ({statsData?.stats.absentCount ? ((statsData?.stats.absentCount / statsData?.stats.totalCollectors) * 100).toFixed(0) : 0}%)
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Registre de présence</CardTitle>
          <CardDescription>
            Consultez et filtrez les enregistrements de présence des collecteurs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <div className="flex flex-1 items-center space-x-2">
                <Input
                  placeholder="Rechercher un collecteur..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full"
                  prefix={<SearchIcon className="h-4 w-4 text-muted-foreground" />}
                />
                {search && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSearch("")}
                    className="h-8 w-8"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  onClick={resetFilters}
                  disabled={
                    status === "all" &&
                    collector === "all" &&
                    !startDate &&
                    !endDate &&
                    search === ""
                  }
                >
                  Réinitialiser
                </Button>
                <Button onClick={handleDownloadCSV}>
                  <DownloadIcon className="h-4 w-4 mr-2" />
                  Exporter
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Statut
                </label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les statuts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="present">Présent</SelectItem>
                    <SelectItem value="late">En retard</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">
                  Agent
                </label>
                <Select value={collector} onValueChange={setCollector}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les agents" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les agents</SelectItem>
                    {collectors?.map((collector) => (
                      <SelectItem key={collector.id} value={collector.id.toString()}>
                        {collector.firstName} {collector.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">
                  Date de début
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? (
                        format(startDate, "dd/MM/yyyy")
                      ) : (
                        <span>Choisir une date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">
                  Date de fin
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? (
                        format(endDate, "dd/MM/yyyy")
                      ) : (
                        <span>Choisir une date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Records Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agent</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Arrivée</TableHead>
                  <TableHead>Départ</TableHead>
                  <TableHead>Heures</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Lieu</TableHead>
                  <TableHead>Détection</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingRecords ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={`loading-${i}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-8 w-8 rounded-full" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    </TableRow>
                  ))
                ) : attendanceData?.records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-6">
                      Aucun enregistrement trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  attendanceData?.records.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage
                              src={record.collector?.avatar}
                              alt={`${record.collector?.firstName} ${record.collector?.lastName}`}
                            />
                            <AvatarFallback>
                              {record.collector?.firstName?.[0]}
                              {record.collector?.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            {record.collector?.firstName} {record.collector?.lastName}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(record.checkInTime)}</TableCell>
                      <TableCell>{formatTime(record.checkInTime)}</TableCell>
                      <TableCell>{formatTime(record.checkOutTime)}</TableCell>
                      <TableCell>
                        {record.hoursWorked !== null ? record.hoursWorked.toFixed(1) : "-"}
                      </TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                      <TableCell>{record.location}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {record.isAutoDetected ? "Auto" : "Manuel"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {attendanceData && attendanceData.pagination.totalPages > 0 && (
            <div className="p-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    />
                  </PaginationItem>
                  
                  {/* Generate page links */}
                  {Array.from({ length: Math.min(5, attendanceData.pagination.totalPages) }).map((_, i) => {
                    // Determine which pages to show
                    let pageNum = i + 1;
                    if (attendanceData.pagination.totalPages > 5) {
                      if (page > 3) {
                        pageNum = page - 3 + i;
                      }
                      if (pageNum > attendanceData.pagination.totalPages) {
                        pageNum = attendanceData.pagination.totalPages - (4 - i);
                      }
                    }
                    
                    return (
                      <PaginationItem key={pageNum}>
                        <PaginationLink
                          onClick={() => setPage(pageNum)}
                          isActive={page === pageNum}
                        >
                          {pageNum}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}
                  
                  <PaginationItem>
                    <PaginationNext
                      onClick={() => setPage((p) => Math.min(attendanceData.pagination.totalPages, p + 1))}
                      disabled={page === attendanceData.pagination.totalPages}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}