"use client"
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "next-themes";
const Chart = dynamic(() => import("react-apexcharts"));
interface StatsBlock {
  className?: string;
  title: string;
  total?: number | string;
  series?: number[];
  chartColor?: string;
  chartType?: 'area' | 'bar' | 'line' | 'pie' | 'donut' | 'radialBar';
  opacity?: number
}

const defaultData = [800, 600, 1000, 800, 600, 1000, 800, 900];


const StatisticsBlock = ({
  title = " Static Block",
  total,
  className,
  series = defaultData,
  chartColor = "#00EBFF",
  chartType = "area",
  opacity = 0.1

}: StatsBlock) => {
  const { theme: mode } = useTheme();
  const chartSeries = [
    {
      data: series
    }
  ];

  const options: any = {
    chart: {
      toolbar: {
        autoSelected: "pan",
        show: false,
      },
      offsetX: 0,
      offsetY: 0,
      zoom: {
        enabled: false,
      },
      sparkline: {
        enabled: true,
      },
    },

    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
      width: 2,
    },
    colors: [chartColor],

    tooltip: {
      enabled: false,
    },
    markers: {
      size: 0,
      hover: {
        size: 0,
      },
    },
    states: {
      hover: {
        filter: {
          type: "none",
        },
      },
      active: {
        filter: {
          type: "none",
        },
      },
    },
    grid: {
      show: false,
      padding: {
        left: 0,
        right: 0,
      },
    },
    yaxis: {
      show: false,
    },
    fill: {
      type: "solid",
      opacity: [opacity],
    },
    legend: {
      show: false,
    },
    xaxis: {
      low: 0,
      offsetX: 0,
      offsetY: 0,
      show: false,
      labels: {
        low: 0,
        offsetX: 0,
        show: false,
      },
      axisBorder: {
        low: 0,
        offsetX: 0,
        show: false,
      }
    }
  };
  return (
    <Card className={cn("rounded-sm border border-slate-200/80 shadow-sm bg-white hover:shadow-md transition-all duration-200", className)}>
      <CardContent className="py-5 px-5">
        <div className="flex items-center gap-4">
          <div className="flex-none pointer-events-none select-none">
            <Chart
              options={options}
              series={chartSeries}
              type={chartType}
              height={48}
              width={48}
            />
          </div>
          <div className="flex-1">
            <div className="text-slate-500 text-xs mb-1 font-medium">
              {title}
            </div>
            <div className="text-slate-900 text-2xl font-bold tracking-tight">
              {total === undefined || total === null ? (
                <div className="h-7 w-20 bg-slate-200/70 rounded animate-pulse mt-1" />
              ) : (
                total
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export { StatisticsBlock };