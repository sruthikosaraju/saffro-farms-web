import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";
import { format, parseISO } from "date-fns";
import type { DailyForecast } from "@shared/schema";

interface AqiTrendChartProps {
  data: DailyForecast[];
}

export function AqiTrendChart({ data }: AqiTrendChartProps) {
  return (
    <div className="w-full h-[300px] mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis 
            dataKey="date" 
            tickFormatter={(value) => format(parseISO(value), "EEE")}
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            dy={10}
          />
          <YAxis 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: "hsl(var(--card))", 
              borderColor: "hsl(var(--border))",
              borderRadius: "8px",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" 
            }}
            itemStyle={{ color: "hsl(var(--foreground))" }}
            formatter={(value: number) => [value, "AQI"]}
            labelFormatter={(label) => format(parseISO(label), "MMMM d, yyyy")}
          />
          <ReferenceLine y={300} stroke="hsl(var(--destructive))" strokeDasharray="3 3" label={{ position: 'top', value: 'Hazardous', fill: 'hsl(var(--destructive))', fontSize: 10 }} />
          
          <Line 
            type="monotone" 
            dataKey="aqi" 
            stroke="hsl(var(--primary))" 
            strokeWidth={3}
            dot={{ r: 4, fill: "hsl(var(--primary))", strokeWidth: 2, stroke: "#fff" }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
