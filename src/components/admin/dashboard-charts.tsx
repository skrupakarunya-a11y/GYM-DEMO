'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/primitives';

export function DashboardCharts({
  revenueChart,
  growthChart,
}: {
  revenueChart: { month: string; revenue: number }[];
  growthChart: { month: string; personal: number; regular: number; total: number }[];
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">Membership Growth</h3>
            <p className="text-xs text-zinc-400">Personal Training vs Regular registrations</p>
          </div>
        </div>
        <div className="h-64 w-full">
          {growthChart.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-zinc-500">
              No registration data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growthChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12161f',
                    border: '1px solid rgba(159, 18, 57,0.25)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="personal" name="Personal Training" fill="#9f1239" radius={[4, 4, 0, 0]} />
                <Bar dataKey="regular" name="Regular Training" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">Monthly Revenue (INR)</h3>
            <p className="text-xs text-zinc-400">Verified membership payments</p>
          </div>
        </div>
        <div className="h-64 w-full">
          {revenueChart.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-zinc-500">
              No verified payments recorded yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChart}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9f1239" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#9f1239" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12161f',
                    border: '1px solid rgba(159, 18, 57,0.25)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (₹)"
                  stroke="#9f1239"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
}
