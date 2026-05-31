import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../services/AuthContext';

interface ReportRow {
  reg_no: string;
  name: string;
  leaveCount: number;
  odCount: number;
    department?: string; // optional if not always present
}

const ReportsAnalytics = () => {
  const { user, token } = useAuth();
  const [reports, setReports] = useState<ReportRow[]>([]);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        // Fetch merged reports from backend
        const res = await axios.get('http://localhost:3000/api/reports', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        let data: ReportRow[] = Array.isArray(res.data) ? res.data : [];

        // Filter for student or HOD if backend doesn't already filter
        if (user?.type === 'student') {
          data = data.filter(row => row.reg_no === user.regNo);
        } else if (user?.type === 'hod') {
          data = data.filter(row => row.department === user.department);
        }

        setReports(data);
      } catch (err) {
        console.error('Failed to fetch reports:', err);
      }
    };

    fetchReports();
  }, [token, user]);

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-xl font-bold mb-4">Department Analytics</h2>
      <table className="min-w-full border border-gray-200">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="px-4 py-2 border">Register No</th>
            <th className="px-4 py-2 border">Name</th>
            <th className="px-4 py-2 border">Leave Requests</th>
            <th className="px-4 py-2 border">OD Requests</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((row, idx) => (
            <tr key={idx} className="hover:bg-gray-50">
              <td className="px-4 py-2 border">{row.reg_no}</td>
              <td className="px-4 py-2 border">{row.name}</td>
              <td className="px-4 py-2 border text-center">{row.leaveCount}</td>
              <td className="px-4 py-2 border text-center">{row.odCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReportsAnalytics;
