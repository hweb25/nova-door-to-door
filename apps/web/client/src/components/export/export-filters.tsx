import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarIcon, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ExportButton } from "./export-button";

export interface FilterOption {
  id: string;
  label: string;
  options?: { value: string; label: string }[];
  type: "select" | "text" | "date";
}

interface ExportFiltersProps {
  title: string;
  endpoint: string;
  filters: FilterOption[];
  showExportButton?: boolean;
  exportButtonLabel?: string;
  onFilterChange?: (filters: Record<string, string>) => void;
}

export function ExportFilters({
  title,
  endpoint,
  filters,
  showExportButton = true,
  exportButtonLabel = "Export",
  onFilterChange,
}: ExportFiltersProps) {
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [dateRange, setDateRange] = useState<{
    from?: Date;
    to?: Date;
  }>({});

  const handleFilterChange = (id: string, value: string) => {
    const updatedFilters = { ...filterValues, [id]: value };
    setFilterValues(updatedFilters);
    onFilterChange?.(updatedFilters);
  };

  const handleDateChange = (range: { from?: Date; to?: Date }, fieldId: string) => {
    setDateRange(range);

    if (range.from) {
      const fromDate = format(range.from, "yyyy-MM-dd");
      handleFilterChange(`${fieldId}From`, fromDate);
    }

    if (range.to) {
      const toDate = format(range.to, "yyyy-MM-dd");
      handleFilterChange(`${fieldId}To`, toDate);
    }
  };

  const handleClearFilters = () => {
    setFilterValues({});
    setDateRange({});
    onFilterChange?.({});
  };

  const renderFilterInput = (filter: FilterOption) => {
    switch (filter.type) {
      case "select":
        return (
          <Select
            value={filterValues[filter.id] || ""}
            onValueChange={(value) => handleFilterChange(filter.id, value)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={`Select ${filter.label}`} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {filter.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        );

      case "text":
        return (
          <Input
            type="text"
            placeholder={`Search by ${filter.label.toLowerCase()}`}
            value={filterValues[filter.id] || ""}
            onChange={(e) => handleFilterChange(filter.id, e.target.value)}
          />
        );

      case "date":
        return (
          <div className="flex flex-col space-y-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !dateRange.from && !dateRange.to && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    "Select date range"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  selected={dateRange}
                  onSelect={(range) => handleDateChange(range || {}, filter.id)}
                />
              </PopoverContent>
            </Popover>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-medium">{title}</CardTitle>
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
            disabled={Object.keys(filterValues).length === 0}
          >
            <XCircle className="mr-2 h-4 w-4" />
            Clear filters
          </Button>
          {showExportButton && (
            <ExportButton
              endpoint={endpoint}
              params={filterValues}
              label={exportButtonLabel}
              size="sm"
            />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filters.map((filter) => (
            <div key={filter.id} className="space-y-2">
              <Label htmlFor={filter.id}>{filter.label}</Label>
              {renderFilterInput(filter)}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}