
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface MonthlyChartItem {
  month: string;
  income: number;
  expenses: number;
}

interface DashboardChartProps {
  data: MonthlyChartItem[];
}

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DashboardChart({
  data,
}: DashboardChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
        />

        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
        />

        <Tooltip
          formatter={(value) => formatMoney(Number(value))}
        />

        <Bar
          dataKey="income"
          name="Income"
          fill="#7658e8"
          radius={[5, 5, 0, 0]}
        />

        <Bar
          dataKey="expenses"
          name="Expenses"
          fill="#36b98a"
          radius={[5, 5, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
