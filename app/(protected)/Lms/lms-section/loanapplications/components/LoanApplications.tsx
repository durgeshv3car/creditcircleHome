"use client";
import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { fetchLoanFilters, fetchLoans } from "../../../../services/loans/api";
import { DataProps } from "../../loanapplications/table/columns";
import PartnerStatus from "../components/PartnerStatus";
import Loader from "@/components/loader";

const ExampleTwo = dynamic(() => import(".././table"), {
  loading: () => <Loader className="min-h-[50vh] h-auto" />,
  ssr: false,
});

export interface SelectedValues {
  netMonthlyIncome: string[] | null;
  loanType: (string | { name: string })[] | null;
  profession: (string | { name: string })[] | null;
  phoneNumber: (string | { name: string })[] | null;
  desiredLoanAmount: (string | { name: string })[] | null;
  loanTenure: (string | { name: string })[] | null;
  employmentStatus: (string | { name: string })[] | null;
  hasCreditCard: (string | { name: string })[] | null;
  employmentLevel: (string | { name: string })[] | null;
  loanPurpose: (string | { name: string })[] | null;
  hasGST: (boolean | { name: boolean })[] | null;
  businessType: (string | { name: string })[] | null;
  natureOfBusiness: (string | { name: string })[] | null;
  yearsInBusiness: (string | { name: string })[] | null;
  businessTurnover: (string | { name: string })[] | null;
  businessIncome: (string | { name: string })[] | null;
  studentIncome: (string | { name: string })[] | null;
}

const INITIAL_SELECTED_VALUES: SelectedValues = {
  phoneNumber: null,
  desiredLoanAmount: null,
  loanTenure: null,
  loanType: null,
  employmentStatus: null,
  netMonthlyIncome: null,
  hasCreditCard: null,
  employmentLevel: null,
  loanPurpose: null,
  hasGST: null,
  businessType: null,
  natureOfBusiness: null,
  yearsInBusiness: null,
  businessTurnover: null,
  businessIncome: null,
  profession: null,
  studentIncome: null,
};

const LeadPage = ({ token }: { token: string }) => {
  const [selectedValues, setSelectedValues] = useState<SelectedValues>(
    INITIAL_SELECTED_VALUES
  );
  const [appliedFilters, setAppliedFilters] = useState<SelectedValues>(
    INITIAL_SELECTED_VALUES
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleApplyFilter = () => {
    setCurrentPage(1);
    setAppliedFilters({ ...selectedValues });
  };

  const handleResetFilter = () => {
    setCurrentPage(1);
    setPhoneSearch("");
    setAppliedFilters({ ...INITIAL_SELECTED_VALUES });
  };

  const [columns, setColumns] = useState<any[]>([]);
  const [data, setData] = useState<DataProps[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refresh, setRefresh] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<DataProps | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [datesLoaded, setDatesLoaded] = useState(false);
  const [pageSize, setPageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsCount, setRecordsCount] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedStatusPartner, setSelectedStatusPartner] = useState<string>("");
  const [phoneSearch, setPhoneSearch] = useState<string>("");
  const [filterOptions, setFilterOptions] = useState<Record<string, string[]>>({});

  // Load dates from localStorage
  useEffect(() => {
    const storedStart = localStorage.getItem("startDateLoan");
    const storedEnd = localStorage.getItem("endDateLoan");

    if (storedStart && storedEnd) {
      setStartDate(storedStart);
      setEndDate(storedEnd);
    }
    setDatesLoaded(true);
  }, []);

  // Load distinct filter options once on mount
  useEffect(() => {
    let active = true;
    fetchLoanFilters()
      .then((res) => {
        if (active && res) setFilterOptions(res);
      })
      .catch((err) => console.error("Error fetching filter options:", err));
    return () => {
      active = false;
    };
  }, []);

  // Refresh matching phoneNumber suggestions when searching by phone number
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLoanFilters({ phoneSearch, phoneOnly: true })
        .then((res) => {
          if (res?.phoneNumber) {
            setFilterOptions((prev) => ({ ...prev, phoneNumber: res.phoneNumber }));
          }
        })
        .catch((err) => console.error("Error fetching phone options:", err));
    }, 250);
    return () => clearTimeout(timer);
  }, [phoneSearch]);

  useEffect(() => {
    const loadColumns = async () => {
      const mod = await import(".././table/columns");
      const cols = mod.columns({
        isModalOpen,
        setIsModalOpen,
        setSelectedRow,
        pageSize,
        totalPages,
        currentPage,
        recordsCount,
      });
      setColumns(cols);
    };
    loadColumns();
  }, [isModalOpen, pageSize, totalPages, currentPage, recordsCount]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params: any = {
      page: currentPage,
      pageSize: pageSize,
    };
    try {
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (selectedStatusPartner && selectedStatusPartner !== "Partners") {
        params.partner = selectedStatusPartner;
      }
      if (selectedStatus && selectedStatus !== "Status") {
        params.status = selectedStatus;
      }

      Object.entries(appliedFilters).forEach(([key, value]) => {
        if (
          value !== null &&
          value !== undefined &&
          String(value).trim() !== "" &&
          value !== "All"
        ) {
          params[key] = value;
        }
      });

      const result = await fetchLoans(params);
      setData(result?.data || []);
      setTotalPages(result?.totalPages || 0);
      setRecordsCount(result?.totalRecords || 0);
    } catch (error) {
      console.error("Error fetching data:", error);
      setData([]);
      setTotalPages(0);
      setRecordsCount(0);
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    pageSize,
    startDate,
    endDate,
    selectedStatus,
    selectedStatusPartner,
    appliedFilters,
  ]);

  useEffect(() => {
    if (datesLoaded) {
      fetchData();
    }
  }, [datesLoaded, refresh, fetchData]);

  return (
    <div>
      <ExampleTwo
        selectedValues={selectedValues}
        setSelectedValues={setSelectedValues}
        onFilter={handleApplyFilter}
        onReset={handleResetFilter}
        filterOptions={filterOptions}
        phoneSearch={phoneSearch}
        setPhoneSearch={setPhoneSearch}
        allData={data}
        tableData={data}
        tableColumns={columns}
        token={token}
        pageSize={pageSize}
        setPageSize={setPageSize}
        totalPages={totalPages}
        setTotalPages={setTotalPages}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        setSelectedStatus={setSelectedStatus}
        selectedStatus={selectedStatus}
        setSelectedStatusPartner={setSelectedStatusPartner}
        selectedStatusPartner={selectedStatusPartner}
        recordsCount={recordsCount}
        isLoading={loading}
      />
      {isModalOpen && selectedRow && (
        <PartnerStatus
          isOpen={isModalOpen}
          close={() => {
            setIsModalOpen(false);
            setSelectedRow(null);
          }}
          loanDataStatus={selectedRow.loanDataStatus}
        />
      )}
    </div>
  );
};

export default LeadPage;
