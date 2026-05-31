import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  CheckCircle,
  Calendar,
  User,
  MessageSquare,
  XCircle,
} from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../services/AuthContext';
import { LeaveRequest } from './LeaveRequestList';
import { ODRequest } from './ODRequestList';

const formatDate = (dateString) => format(new Date(dateString), 'dd MMM yyyy');

// ✅ Add type prop
const HODApproval = ({ type }: { type: 'od' | 'leave' }) => {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { token } = useAuth();

  // ✅ Fetch only based on type
  const fetchRequests = async () => {
    try {
      const endpoint =
        type === 'od' ? 'http://localhost:3000/api/ods' : 'http://localhost:3000/api/leaves';

      const res = await axios.get<ODRequest[] | LeaveRequest[]>(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = res.data
        .filter((req) => req.status === 'pending')
        .map((req: any) => ({
          id: req.id,
          type: type.toUpperCase(),
          studentName: req.Student?.name || 'N/A',
          rollNumber: req.Student?.reg_no || 'N/A',
          department: req.Student?.department || 'N/A',
          reason: req.reason,
          startDate: req.from_date,
          endDate: req.to_date,
          submittedAt: req.created_at,
        }));

      setRequests(data);
    } catch (err) {
      console.error(`Error fetching ${type.toUpperCase()} requests:`, err);
    }
  };

  const handleApproval = async (id: number, requestType: string, status: string) => {
    try {
      setIsSubmitting(true);
      const url = requestType === 'od'
        ? `http://localhost:3000/api/ods/${id}/status`
        : `http://localhost:3000/api/leaves/${id}/status`;

      await axios.patch(
        url,
        {
          status,
          review_comment: comments,
          reviewed_at: new Date().toISOString(),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setComments('');
      setSelectedRequest(null);
      fetchRequests(); // ✅ Refetch the filtered type
    } catch (err) {
      console.error('Error updating status:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [type]);

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No Pending {type === 'od' ? 'OD' : 'Leave'} Requests
        </h3>
        <p className="text-gray-500">
          All {type === 'od' ? 'OD' : 'Leave'} requests have been processed.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          Pending {type === 'od' ? 'OD' : 'Leave'} Requests
        </h2>
        <span className="text-sm text-gray-500">{requests.length} pending requests</span>
      </div>

      <div className="grid gap-6">
        {requests.map((request) => (
          <div
            key={`${request.type}-${request.id}`}
            className="bg-white rounded-lg shadow-lg border border-gray-200 p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {request.studentName} ({request.rollNumber})
                </h3>
                <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    {formatDate(request.startDate)} - {formatDate(request.endDate)}
                  </span>
                  <span className="flex items-center">
                    <User className="w-4 h-4 mr-1" />
                    {request.department}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-800">
                    {request.type}
                  </span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                Pending
              </span>
            </div>

            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Reason:</h4>
              <p className="text-gray-600 text-sm">{request.reason}</p>
            </div>

            <div className="text-xs text-gray-400 mb-4">
              Submitted on {formatDate(request.submittedAt)}
            </div>

            {selectedRequest === `${request.type}-${request.id}` ? (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MessageSquare className="w-4 h-4 inline mr-2" />
                    Comments (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Add any comments or feedback..."
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => handleApproval(Number(request.id), type, 'approved')}
                    disabled={isSubmitting}
                    className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {isSubmitting ? 'Processing...' : 'Approve'}
                  </button>
                  <button
                    onClick={() => handleApproval(Number(request.id), type, 'rejected')}
                    disabled={isSubmitting}
                    className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    {isSubmitting ? 'Processing...' : 'Reject'}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedRequest(null);
                      setComments('');
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setSelectedRequest(`${request.type}-${request.id}`)}
                className="w-full py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Review Request
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HODApproval;
