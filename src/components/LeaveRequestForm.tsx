import React, { useState } from 'react';
import { Calendar, FileText, Send, Upload } from 'lucide-react';
import { useAuth } from '../services/AuthContext';
import axios from 'axios';

const LeaveRequestForm = () => {
  const { user, token } = useAuth();  // ✅ token from context
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    phone_number: '',
    reason: '',
    documents: [] as File[]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFormData(prev => ({
        ...prev,
        documents: Array.from(e.target.files)
      }));
    } 
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // ✅ Use the token from useAuth() context
    console.log("📦 Token from context:", token);
    if (!token) {
      alert("You are not authenticated. Please log in again.");
      setIsSubmitting(false);
      return;
    }

    const endpoint = 'http://localhost:3000/api/leaves';
    const payload = new FormData();
    payload.append('student_id', String(user?.id));
    payload.append('reason', formData.reason);
    payload.append('from_date', formData.startDate);
    payload.append('to_date', formData.endDate);
    payload.append('phone', formData.phone_number);
    payload.append('status', 'pending');
    payload.append('attendance_type','Leave');

    formData.documents.forEach((file) => {
      payload.append('documents', file);
    });

    try {
      await axios.post(endpoint, payload, {
        headers: {
          Authorization: `Bearer ${token}`,  // ✅ send valid token here
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      });

      setSubmitSuccess(true);
      setFormData({
        startDate: '',
        endDate: '',
        phone_number: '',
        reason: '',
        documents: []
      });

      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (err) {
      console.error('Error submitting leave request:', err);
      alert("Leave submission failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Leave</h2>
        <p className="text-gray-600">Fill out the form below to submit your Leave request</p>
      </div>

      {submitSuccess && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 font-medium">Leave request submitted successfully!</p>
          <p className="text-green-600 text-sm">Your request is now pending HOD approval.</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" /> Start Date
            </label>
            <input
              type="date"
              required
              value={formData.startDate}
              onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" /> End Date
            </label>
            <input
              type="date"
              required
              value={formData.endDate}
              onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">📞 Phone Number</label>
          <input
            type="tel"
            required
            pattern="[0-9]{10}"
            placeholder="Enter 10-digit phone number"
            value={formData.phone_number}
            onChange={(e) => setFormData(prev => ({ ...prev, phone_number: e.target.value }))}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-2" /> Reason for Leave
          </label>
          <textarea
            required
            rows={4}
            value={formData.reason}
            onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Upload className="w-4 h-4 inline mr-2" /> Supporting Documents (Optional)
          </label>
          <input
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            onChange={handleFileUpload}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          {formData.documents.length > 0 && (
            <p className="text-sm text-gray-600 mt-2">
              {formData.documents.length} file(s) selected
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              Submitting...
            </div>
          ) : (
            <div className="flex items-center justify-center">
              <Send className="w-5 h-5 mr-2" /> Submit Leave Request
            </div>
          )}
        </button>
      </form>
    </div>
  );
};

export default LeaveRequestForm;
