import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, Calendar, User, FileText } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../services/AuthContext';

export interface LeaveRequest {
  id: number;
  student_id: number;
  reason: string;
  phone_number: string;
  from_date: string;
  to_date: string;
  from_time: string;
  to_time: string;
  status: 'pending' | 'approved' | 'rejected';
  review_comment?: string;
  created_at: string;
  Student: {
    name: string;
    reg_no: string;
    department: string;
  };
}

const LeaveRequestList = () => {
  const { user, token } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    const fetchLeaveRequests = async () => {
      try {
        const res = await axios.get('http://localhost:3000/api/leaves', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

console.log("📥 Raw fetched data:", res.data);
console.log("👤 Logged-in user:", user);

       let data = Array.isArray(res.data) ? (res.data as LeaveRequest[]) : [];

        // Filter by student or HOD department
        if (user?.type=== 'student') {
          data = data.filter(req => req.student_id === user.id);
        } else if (user?.type === 'hod') {
          data = data.filter(req => req.Student?.department === user.department);
        }
console.log("✅ Filtered requests:", data);

        setRequests(data);
      } catch (err) {
        console.error('Failed to fetch leave requests:', err);
      }
    };

    fetchLeaveRequests();
  }, [token, user]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Leave Requests</h3>
        <p className="text-gray-500">
          {user?.type === 'student'
            ? "You haven't submitted any Leave requests yet."
            : 'No Leave requests found for your department.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          {user?.type === 'student' ? 'My Leave Requests' : 'Department Leave Requests'}
        </h2>
        <span className="text-sm text-gray-500">{requests.length} requests</span>
      </div>

      <div className="grid gap-6">
        {requests.map((request) => (
          <div
            key={request.id}
            className="bg-white rounded-lg shadow-lg border border-gray-200 p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                {getStatusIcon(request.status)}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {user?.type === 'hod' && (
                      <span>
                        {request.Student.name} ({request.Student.reg_no}) -{' '}
                      </span>
                    )}
                    Leave Request
                  </h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                    <span className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {formatDate(request.from_date)} - {formatDate(request.to_date)}
                    </span>
                    <span className="flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      {request.Student.department}
                    </span>
                  </div>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                  request.status
                )}`}
              >
                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
              </span>
            </div>

            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Reason:</h4>
              <p className="text-gray-600 text-sm">{request.reason}</p>
            </div>

            {request.review_comment && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-2">HOD Comments:</h4>
                <p className="text-gray-600 text-sm">{request.review_comment}</p>
              </div>
            )}

            <div className="text-xs text-gray-400">
              Submitted on {formatDate(request.created_at)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LeaveRequestList;
