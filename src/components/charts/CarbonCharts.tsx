'use client';

import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { FullAssessmentResult } from '@/src/types/carbon';
import { formatKg, formatShortDate } from '@/src/utils/formatters';

const CATEGORY_COLORS = {
  transportation: '#123B2A',
  electricity: '#1F7A4D',
  lifestyle: '#65B98A',
};

export function CategoryDonutChart({
  assessment,
}: {
  assessment: FullAssessmentResult;
}) {
  const data = [
    {
      name: 'Transportation',
      value: Number(assessment.categories.transportation.monthlyKgCo2e.toFixed(1)),
      color: CATEGORY_COLORS.transportation,
    },
    {
      name: 'Electricity',
      value: Number(assessment.categories.electricity.monthlyKgCo2e.toFixed(1)),
      color: CATEGORY_COLORS.electricity,
    },
    {
      name: 'Lifestyle (est.)',
      value: Number(assessment.categories.lifestyle.monthlyKgCo2e.toFixed(1)),
      color: CATEGORY_COLORS.lifestyle,
    },
  ];

  const total = data.reduce((acc, d) => acc + d.value, 0);

  if (total === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[#5A665C]">
        All category emissions are 0 kg CO2e/month.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={62}
            outerRadius={92}
            paddingAngle={2}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} stroke="#FFFFFF" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip
            formatter={(val) => [
              `${formatKg(Number(val ?? 0))} kg CO2e/mo`,
              'Emissions',
            ]}
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#DCE2D8',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value: string) => (
              <span className="text-xs font-medium text-[#202820]">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryBarChart({
  assessment,
  simulatedAssessment,
}: {
  assessment: FullAssessmentResult;
  simulatedAssessment?: FullAssessmentResult;
}) {
  const data = [
    {
      category: 'Transportation',
      Current: Number(assessment.categories.transportation.monthlyKgCo2e.toFixed(1)),
      ...(simulatedAssessment
        ? {
            Simulated: Number(
              simulatedAssessment.categories.transportation.monthlyKgCo2e.toFixed(1)
            ),
          }
        : {}),
    },
    {
      category: 'Electricity',
      Current: Number(assessment.categories.electricity.monthlyKgCo2e.toFixed(1)),
      ...(simulatedAssessment
        ? {
            Simulated: Number(
              simulatedAssessment.categories.electricity.monthlyKgCo2e.toFixed(1)
            ),
          }
        : {}),
    },
    {
      category: 'Lifestyle (est.)',
      Current: Number(assessment.categories.lifestyle.monthlyKgCo2e.toFixed(1)),
      ...(simulatedAssessment
        ? {
            Simulated: Number(
              simulatedAssessment.categories.lifestyle.monthlyKgCo2e.toFixed(1)
            ),
          }
        : {}),
    },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DCE2D8" vertical={false} />
          <XAxis
            dataKey="category"
            tick={{ fontSize: 12, fill: '#5A665C' }}
            axisLine={{ stroke: '#DCE2D8' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#5A665C' }}
            axisLine={false}
            tickLine={false}
            unit=" kg"
          />
          <Tooltip
            formatter={(val, name) => [
              `${formatKg(Number(val ?? 0))} kg CO2e/mo`,
              String(name ?? ''),
            ]}
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#DCE2D8',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          {simulatedAssessment ? <Legend wrapperStyle={{ fontSize: '12px' }} /> : null}
          <Bar
            dataKey="Current"
            fill="#123B2A"
            radius={[6, 6, 0, 0]}
            maxBarSize={48}
          />
          {simulatedAssessment ? (
            <Bar
              dataKey="Simulated"
              fill="#65B98A"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
          ) : null}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HistoricalTrendChart({
  assessments,
}: {
  assessments: FullAssessmentResult[];
}) {
  // Oldest to newest chronologically
  const chronological = [...assessments]
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    .map((item, idx) => ({
      label: `#${idx + 1} · ${formatShortDate(item.createdAt)}`,
      Total: Number(item.totalMonthlyKgCo2e.toFixed(1)),
      Transport: Number(item.categories.transportation.monthlyKgCo2e.toFixed(1)),
      Electricity: Number(item.categories.electricity.monthlyKgCo2e.toFixed(1)),
      Lifestyle: Number(item.categories.lifestyle.monthlyKgCo2e.toFixed(1)),
    }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chronological} margin={{ top: 10, right: 20, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DCE2D8" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#5A665C' }}
            axisLine={{ stroke: '#DCE2D8' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#5A665C' }}
            axisLine={false}
            tickLine={false}
            unit=" kg"
          />
          <Tooltip
            formatter={(val, name) => [
              `${formatKg(Number(val ?? 0))} kg CO2e/mo`,
              String(name ?? ''),
            ]}
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#DCE2D8',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="Total"
            stroke="#123B2A"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#123B2A' }}
          />
          <Line
            type="monotone"
            dataKey="Transport"
            stroke="#1F7A4D"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="Electricity"
            stroke="#65B98A"
            strokeWidth={1.5}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
