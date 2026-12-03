import React, { useEffect, useState } from 'react';
import { reportApi } from '../../api/reportApi';
import { useAuth } from '../../context/AuthContext';
import { EventReportItem } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { BarChart3, Download, Search, AlertCircle } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { isSuperAdmin } = useAuth();
  const [reports, setReports] = useState<EventReportItem[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFunc = isSuperAdmin ? reportApi.getSystemReports : reportApi.getOrganiserReports;
    fetchFunc()
      .then(setReports)
      .catch((err) => setError(err.response?.data?.message || 'Failed to load report metrics.'))
      .finally(() => setIsLoading(false));
  }, [isSuperAdmin]);

  const exportToCSV = () => {
    if (reports.length === 0) return;

    const headers = [
      'Event Title',
      'Category',
      'Organiser',
      'Event Date',
      'Max Capacity',
      'Confirmed',
      'Waitlisted',
      'Cancelled',
      'Attended',
      'Attendance Rate %',
      'Capacity Utilization %',
    ];

    const rows = reports.map((r) => [
      `"${r.title.replace(/"/g, '""')}"`,
      `"${r.categoryName}"`,
      `"${r.organiserName}"`,
      new Date(r.eventDate).toLocaleDateString(),
      r.maxCapacity,
      r.confirmedCount,
      r.waitlistCount,
      r.cancelledCount,
      r.attendedCount,
      r.attendanceRate,
      r.capacityUtilization,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VerveHub_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = reports.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.categoryName.toLowerCase().includes(search.toLowerCase()) ||
      r.organiserName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1D1D1F]">Event Performance Analytics</h1>
          <p className="text-sm text-[#6E6E73] mt-1">
            Capacity utilization, waitlist ratios, and attendance rates for post-event evaluations.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-black/[0.08] text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/25 focus:border-[#0071E3]"
            />
          </div>

          <button
            onClick={exportToCSV}
            className="inline-flex items-center px-4 py-2 bg-white border border-black/[0.08] text-[#1D1D1F] font-semibold text-xs rounded-full hover:bg-[#F5F5F7] transition shadow-sm"
          >
            <Download className="w-4 h-4 mr-2 text-[#6E6E73]" /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <LoadingSpinner message="Generating report matrices..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No reports available"
          description="Reports will generate as corporate events are created and attended."
          icon={BarChart3}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Event &amp; Category</th>
                  <th className="px-6 py-4">Organiser</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Registrations</th>
                  <th className="px-6 py-4">Attendance Rate</th>
                  <th className="px-6 py-4">Capacity Utilization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr key={r.eventId} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 line-clamp-1">{r.title}</div>
                      <span className="text-xs text-indigo-600 font-semibold">{r.categoryName}</span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600">
                      {r.organiserName}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                      {new Date(r.eventDate).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                      <div>
                        <span className="font-bold text-slate-900">{r.confirmedCount}</span> / {r.maxCapacity} Confirmed
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {r.waitlistCount} WL • {r.cancelledCount} Cancelled
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full rounded-full"
                            style={{ width: `${Math.min(100, r.attendanceRate)}%` }}
                          ></div>
                        </div>
                        <span className="text-xs font-bold text-slate-700">{r.attendanceRate}%</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{r.attendedCount} attended</span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              r.capacityUtilization >= 100 ? 'bg-amber-500' : 'bg-indigo-600'
                            }`}
                            style={{ width: `${Math.min(100, r.capacityUtilization)}%` }}
                          ></div>
                        </div>
                        <span className="text-xs font-bold text-slate-700">{r.capacityUtilization}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
