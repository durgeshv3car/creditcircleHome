"use client";
import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { fetchUserFilters, fetchUsers } from "../../../../services/users/api";
import { ColumnDef } from "@tanstack/react-table";
import { DataProps } from ".././table/columns";
import { useRouter } from "next/navigation";
import PartnerStatusModal from "./PartnerStatus";
import Loader from "@/components/loader";

export type SelectedValues = {
  [key: string]: string[];
};

const ExampleTwo = dynamic(() => import(".././table"), {
  loading: () => <Loader className="min-h-[50vh] h-auto" />,
  ssr: false,
});
interface LeadPageProps {
  token: string;
}

const INITIAL_FILTERS: SelectedValues = {
  state: [],
  city: [],
  pincode: [],
  dob: [],
  netMonthlyIncome: [],
  loanType: [],
  profession: [],
};

const cloneFilters = (values: SelectedValues): SelectedValues =>
  Object.fromEntries(
    Object.entries(values).map(([key, val]) => [
      key,
      Array.isArray(val) ? [...val] : [],
    ])
  );

const LeadPage: React.FC<LeadPageProps> = ({ token }) => {
  const [selectedValues, setSelectedValues] =
    useState<SelectedValues>(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<SelectedValues>(INITIAL_FILTERS);
  const [searchTerm, setSearchTerm] = useState("");

  const [data, setData] = useState<DataProps[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refresh, setRefresh] = useState<boolean>(false);
  const [tableColumns, setTableColumns] = useState<ColumnDef<DataProps>[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<{
    id: string;
    phoneNumber: number;
  } | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [datesLoaded, setDatesLoaded] = useState(false);
  const [pageSize, setPageSize] = React.useState(20);
  const [totalPages, setTotalPages] = React.useState(0);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [recordsCount, setRecordsCount] = useState(0);
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<string>("all");

  const options = [
    { value: "all", label: "All" },
    { value: "phoneNumber", label: "PhoneNumber" },
    { value: "firstName", label: "FirstName" },
    { value: "email", label: "Email" },
    { value: "score", label: "Score" },
    { value: "status", label: "Status" },
  ];
  const [allFilterOptions, setAllFilterOptions] = useState<
    Record<string, string[]>
  >({
    state: [],
    city: [],
    pincode: [],
    dob: [],
    netMonthlyIncome: [],
    loanType: [],
    profession: [],
  });

  const router = useRouter();

  // Load dates from localStorage
  useEffect(() => {
    const storedStart = localStorage.getItem("startDateLead");
    const storedEnd = localStorage.getItem("endDateLead");

    if (storedStart && storedEnd) {
      setStartDate(storedStart);
      setEndDate(storedEnd);
    }
    setDatesLoaded(true);
  }, []);

  type Lead = {
    createdAt: string;
    [key: string]: any;
  };

  // Helper function to clean array data
  const cleanArrayData = (arr: any[]): string[] => {
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((item) => item !== null && item !== undefined && item !== "")
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
  };

  // Fetch filter options from backend
  const fetchFilters = useCallback(async () => {
    try {
      const params: any = {};
      if (currentPage) params.page = currentPage;
      if (pageSize) params.pageSize = pageSize;
      if (searchTerm) params.pincodeSearch = searchTerm;

      if (selectedValues.state?.length)
        params.state = selectedValues.state.join(",");
      if (selectedValues.city?.length)
        params.city = selectedValues.city.join(",");
      if (selectedValues.pincode?.length)
        params.pincode = selectedValues.pincode.join(",");
      if (selectedValues.ageRange?.length)
        params.ageRange = selectedValues.ageRange.join(",");
      if (selectedValues.incomeRange?.length)
        params.incomeRange = selectedValues.incomeRange.join(",");
      if (selectedValues.loanType?.length)
        params.loanType = selectedValues.loanType.join(",");
      if (selectedValues.profession?.length)
        params.profession = selectedValues.profession.join(",");

      const filterData = await fetchUserFilters(params);

      // Clean and deduplicate the data
      const uniqueStates = [
        ...new Set(cleanArrayData(filterData.states || [])),
      ];
      const uniqueCities = [
        ...new Set(cleanArrayData(filterData.cities || [])),
      ];
      const uniquePincodes = [
        ...new Set(cleanArrayData(filterData.pincodes || [])),
      ];
      const uniqueLoanTypes = [
        ...new Set(cleanArrayData(filterData.loanTypes || [])),
      ];
      const uniqueProfessions = [
        ...new Set(cleanArrayData(filterData.professions || [])),
      ];

      // Convert age ranges to labels
      const ageRangeLabels = (filterData.ageRanges || []).map(
        (range: any) => range.label
      );

      // Convert income ranges to labels
      const incomeRangeLabels = (filterData.netMonthlyIncome || []).map(
        (range: any) => range.label
      );

      setAllFilterOptions({
        state: uniqueStates.sort(),
        city: uniqueCities.sort(),
        pincode: uniquePincodes.sort(),
        dob: ageRangeLabels,
        netMonthlyIncome: incomeRangeLabels,
        loanType: uniqueLoanTypes.sort(),
        profession: uniqueProfessions.sort(),
      });
    } catch (error) {
      console.error("Error fetching filters:", error);
    }
  }, [selectedValues, searchTerm, currentPage, pageSize]);

  // Fetch user data
  const fetchData = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        pageSize,
      };

      // ✅ Apply filters only if they have values
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      if (selected === "firstName") params.firstName = query;
      if (selected === "phoneNumber") params.phoneNumber = query;
      if (selected === "email") params.email = query;
      if (selected === "score") params.score = query;

      if (appliedFilters.state?.length) params.state = appliedFilters.state;
      if (appliedFilters.city?.length) params.city = appliedFilters.city;
      if (appliedFilters.pincode?.length)
        params.pincode = appliedFilters.pincode;
      if (appliedFilters.dob?.length) params.age = appliedFilters.dob;
      if (appliedFilters.loanType?.length)
        params.loanType = appliedFilters.loanType;
      if (appliedFilters.profession?.length)
        params.profession = appliedFilters.profession;
      if (appliedFilters.netMonthlyIncome?.length)
        params.netMonthlyIncome = appliedFilters.netMonthlyIncome;
      if (appliedFilters.loanDataStatus?.length)
        params.loanDataStatus = appliedFilters.loanDataStatus;

      // ✅ Fetch data
      const result = await fetchUsers(params);

      // ✅ Update table data
      setData(result?.data || []);
      setTotalPages(result?.totalPages || 0);
      setRecordsCount(result?.totalRecords || 0);

      // ✅ Reset or adjust page size based on filter emptiness
      const emptyFilters = [
        selected === "firstName" ? query : null,
        selected === "phoneNumber" ? query : null,
        selected === "email" ? query : null,
        appliedFilters?.state,
        appliedFilters?.city,
        appliedFilters?.pincode,
        appliedFilters?.dob,
        appliedFilters?.netMonthlyIncome,
        appliedFilters?.loanType,
        appliedFilters?.profession,
      ];

    } catch (error) {
      console.error("Error fetching data:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    pageSize,
    startDate,
    endDate,
    query,
    selected,
    appliedFilters,
  ]);

  // Load table columns
  useEffect(() => {
    const loadColumns = async () => {
      try {
        const columnsModule = await import(".././table/columns");
        setTableColumns(
          columnsModule.columns({
            isModalOpen,
            setIsModalOpen,
            fetchData,
            router,
            selectedUser,
            setSelectedUser,
            pageSize,
            totalPages,
            currentPage,
            recordsCount,
          })
        );
      } catch (error) {
        console.error("Error loading columns:", error);
        setTableColumns([]);
      }
    };

    loadColumns();
  }, [
    fetchData,
    isModalOpen,
    router,
    selectedUser,
    pageSize,
    totalPages,
    currentPage,
  ]);

  // Apply selected filters only when Search is clicked
  const handleSearch = useCallback(() => {
    setCurrentPage(1);
    setAppliedFilters(cloneFilters(selectedValues));
  }, [selectedValues]);

  // Clear applied filters when Reset / Clear all filters is clicked
  const handleReset = useCallback(() => {
    setCurrentPage(1);
    setAppliedFilters(cloneFilters(INITIAL_FILTERS));
  }, []);

  // Fetch user data only when appliedFilters or table query/pagination changes
  useEffect(() => {
    if (datesLoaded) {
      fetchData();
    }
  }, [datesLoaded, fetchData, refresh]);

  // Fetch cascading dropdown options when draft filter selections or searchTerm change
  useEffect(() => {
    if (datesLoaded) {
      fetchFilters();
    }
  }, [datesLoaded, fetchFilters]);

  return (
    <div>
      <ExampleTwo
        selectedValues={selectedValues}
        setSelectedValues={setSelectedValues}
        appliedFilters={appliedFilters}
        onSearch={handleSearch}
        onReset={handleReset}
        tableData={data}
        tableColumns={tableColumns}
        setRefresh={setRefresh}
        allFilterOptions={allFilterOptions}
        token={token}
        pageSize={pageSize}
        setPageSize={setPageSize}
        totalPages={totalPages}
        setTotalPages={setTotalPages}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        options={options}
        query={query}
        setQuery={setQuery}
        selected={selected}
        setSelected={setSelected}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        isLoading={loading}
        recordsCount={recordsCount}
      />
      {selectedUser && (
        <PartnerStatusModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          id={selectedUser.id}
          phoneNumber={String(selectedUser.phoneNumber)}
        />
      )}
    </div>
  );
};

export default LeadPage;
