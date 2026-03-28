import React, { createContext, useContext, useState, useEffect } from "react";
import { getIndustryConfig, type IndustryConfig } from "@/lib/industry-config";

export interface Company {
  id: string;
  name: string;
  industry: string;
  color: string;
  initials: string;
  agents_count: number;
}

interface CompanyContextType {
  selectedCompany: Company;
  setSelectedCompany: (company: Company) => void;
  industryConfig: IndustryConfig;
  companies: Company[];
}

const DEMO_COMPANIES: Company[] = [
  { id: '1', name: 'AZIRM Foundation', industry: 'charity', color: '#10B981', initials: 'AF', agents_count: 8 },
  { id: '2', name: 'SolarMax Québec', industry: 'solar', color: '#F97316', initials: 'SM', agents_count: 12 },
  { id: '3', name: 'SecurHome MTL', industry: 'home_security', color: '#EF4444', initials: 'SH', agents_count: 6 },
  { id: '4', name: 'Bell Porte-à-Porte', industry: 'telecom', color: '#3B82F6', initials: 'BP', agents_count: 15 },
  { id: '5', name: 'RénoPlus Inc.', industry: 'home_improvement', color: '#6366F1', initials: 'RP', agents_count: 9 },
  { id: '6', name: 'Immobilier Montréal', industry: 'real_estate', color: '#8B5CF6', initials: 'IM', agents_count: 7 },
  { id: '7', name: 'GreenPest Solutions', industry: 'pest_control', color: '#14B8A6', initials: 'GP', agents_count: 4 },
  { id: '8', name: 'Parti Avenir QC', industry: 'political', color: '#EC4899', initials: 'PA', agents_count: 20 },
];

const CompanyContext = createContext<CompanyContextType>({
  selectedCompany: DEMO_COMPANIES[0],
  setSelectedCompany: () => {},
  industryConfig: getIndustryConfig('charity'),
  companies: DEMO_COMPANIES,
});

export function CompanyProvider({ children }: { children: React.ReactNode }) {
  const [selectedCompany, setSelectedCompanyState] = useState<Company>(() => {
    const saved = localStorage.getItem('nova-selected-company');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return DEMO_COMPANIES[0];
  });

  const setSelectedCompany = (company: Company) => {
    setSelectedCompanyState(company);
    localStorage.setItem('nova-selected-company', JSON.stringify(company));
  };

  const industryConfig = getIndustryConfig(selectedCompany.industry);

  return (
    <CompanyContext.Provider value={{ selectedCompany, setSelectedCompany, industryConfig, companies: DEMO_COMPANIES }}>
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  const context = useContext(CompanyContext);
  if (!context) throw new Error("useCompany must be used within CompanyProvider");
  return context;
}
