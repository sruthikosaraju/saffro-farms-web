import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

interface PollutionSourceChartProps {
  data: { source: string; percentage: number }[];
}

export function PollutionSourceChart({ data }: PollutionSourceChartProps) {
  // Agricultural palette for bars
  const COLORS = [
    'hsl(var(--risk-low))',
    'hsl(var(--risk-moderate))',
    'hsl(var(--risk-high))',
    'hsl(var(--risk-severe))',
  ];

  return (
    <div className="w-full h-[250px] mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
          <XAxis type="number" hide />
          <YAxis 
            dataKey="source" 
            type="category" 
            width={100}
            stroke="hsl(var(--foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip 
            cursor={{ fill: 'hsl(var(--muted))', opacity: 0.5 }}
            contentStyle={{ 
              backgroundColor: "hsl(var(--card))", 
              borderColor: "hsl(var(--border))",
              borderRadius: "8px"
            }}
            formatter={(value: number) => [`${value}%`, "Contribution"]}
          />
          <Bar dataKey="percentage" radius={[0, 4, 4, 0]} barSize={20}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
