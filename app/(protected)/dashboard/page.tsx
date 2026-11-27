"use client";

import { StatisticsBlock } from "@/components/blocks/statistics-block";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import dynamic from "next/dynamic";
import { fetchApis } from "../services/apiManagement/api";
import { useEffect, useState, useCallback } from "react";
import {  fetchUsersLength } from "../services/users/api";
import { fetchLoansLength } from "../services/loans/api";

const RevinueBarChart = dynamic(
  () => import("@/components/revenue-bar-chart"),
  { ssr: false }
);
const OverviewChart = dynamic(() => import("./components/overview-chart"), {
  ssr: false,
});

const DashboardPage = () => {
  const [apiCount, setApiCount] = useState<number | undefined>(undefined);
  const [userCount, setUserCount] = useState<number | undefined>(undefined);
  const [loanCount, setLoanCount] = useState<number | undefined>(undefined);
  const [appliedLoans, setAppliedLoans] = useState<number>(0);
  const [notAppliedLoans, setNotAppliedLoans] = useState<number>(0);

  const lengthApi = useCallback(async () => {
    try {
      const result = await fetchApis();
      setApiCount(result.data.length);
    } catch (error) {
      console.error("Error fetching data:", error);
      setApiCount(0);
    }
  }, []);

  const lengthUser = useCallback(async (startDate: string, endDate: string) => {
    try {
      const result = await fetchUsersLength(startDate || "", endDate || "");
      setUserCount(result.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      setUserCount(0);
    }
  }, []);

  const lengthLoan = useCallback(async (startDate: string, endDate: string) => {
    try {
      const result = await fetchLoansLength(startDate || "", endDate || "");
      setLoanCount(result.data ?? 0);
      setAppliedLoans(result.appliedLoans ?? 0);
      setNotAppliedLoans(result.notAppliedLoans ?? 0);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoanCount(0);
      setAppliedLoans(0);
      setNotAppliedLoans(0);
    }
  }, []);

  useEffect(() => {
    const storedStart = localStorage.getItem("startDate") || "";
    const storedEnd = localStorage.getItem("endDate") || "";

    lengthApi();
    lengthUser(storedStart, storedEnd);
    lengthLoan(storedStart, storedEnd);
  }, [lengthApi, lengthUser, lengthLoan]);
  
 
  return (
    <div>
      <div className="mb-5">
        <Card className="rounded-sm">
          <CardContent className="p-4">
            <div className="grid md:grid-cols-3 gap-4">
              <StatisticsBlock
                title={"Total Users"}
                total={userCount}
                className="bg-[#0CE7FA]/10 border-none shadow-none rounded-sm"
                chartColor="#00EBFF"
              />
              <StatisticsBlock
                title={"Loan Applications"}
                total={loanCount}
                className="bg-warning/10 border-none shadow-none rounded-sm"
                chartColor="#FB8F65"
              />
              <StatisticsBlock
                title={"Partners"}
                total={apiCount}
                className="bg-[#2563eb]/10 border-none shadow-none rounded-sm"
                chartColor="#2563eb"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 col-span-12 flex flex-col">
          <Card className="h-full flex flex-col justify-between rounded-sm">
            <CardHeader className="flex flex-row items-center px-6 pt-6 pb-2">
              <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
                Partners Loan Approval
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-2 flex-1 flex flex-col justify-center">
              <RevinueBarChart showTitle={false} height={360} />
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-4 col-span-12 flex flex-col">
          <Card className="h-full flex flex-col justify-between rounded-sm">
            <CardHeader className="flex flex-row items-center px-6 pt-6 pb-2">
              <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
                Customers Loans
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-2 flex-1 flex flex-col justify-between">
              <OverviewChart
                height={280}
                totalLoans={loanCount ?? 0}
                appliedLoans={appliedLoans}
                notAppliedLoans={notAppliedLoans}
                skipFetch
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
