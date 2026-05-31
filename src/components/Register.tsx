import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { LogIn, Eye, EyeOff } from 'lucide-react';
import { useAuth, user } from '../services/AuthContext';

interface RegisterResponse {
  token: string;
  user: user;
}

export default function Register() {
  const [userType, setUserType] = useState<'student' | 'hod'>('student');

  // Common fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');

  // Student-specific fields
  const [regNo, setRegNo] = useState('');
  const [gender, setGender] = useState('');
  const [fathersName, setFathersName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [residentialAddress, setResidentialAddress] = useState('');
  const [mobile, setMobile] = useState('');
  const [parentsMobileNo, setParentsMobileNo] = useState('');
  const [aadharCardNo, setAadharCardNo] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { setUser, setToken } = useAuth();
  const navigate = useNavigate();

  const departments = [
    { label: 'Artificial Intelligence and Data Science', value: 'AI&DS' },
    { label: 'Civil Engineering', value: 'CIVIL' },
    { label: 'Computer Science and Engineering', value: 'CSE' },
    { label: 'Electronics and Communication Engineering', value: 'ECE' },
    { label: 'Electrical and Electronics Engineering', value: 'EEE' },
    { label: 'Information Technology', value: 'IT' },
    { label: 'Mechanical Engineering', value: 'MECH' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const endpoint =
      userType === 'student'
        ? 'http://localhost:3000/api/student/register'
        : 'http://localhost:3000/api/admin/register';

    const payload =
      userType === 'student'
        ? {
            reg_no: regNo,
            name,
            gender,
            fathers_name: fathersName,
            date_of_birth: dateOfBirth,
            residential_address: residentialAddress,
            email,
            mobile,
            parents_mobile_no: parentsMobileNo,
            aadhar_card_no: aadharCardNo,
            password,
            department,
            type: userType,
          }
        : {
            name,
            email,
            password,
            department,
            type: userType,
          };

    try {
      const response = await axios.post<RegisterResponse>(endpoint, payload);
      const { token, user } = response.data;

      setToken(token);
      setUser(user);

      if (!user || !user.type) {
        setError('Invalid response from server.');
        return;
      }

      if (user.type === 'student') navigate('/student');
      else if (user.type === 'hod') navigate('/hod');
      else navigate('/');
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-gray-100 p-8 space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4">
            <LogIn className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-1">Register</h2>
          <p className="text-gray-600">Create a new Leave & OD Tracker account</p>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User Type Toggle */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setUserType('student')}
              className={`p-3 rounded-lg border-2 ${
                userType === 'student' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-gray-50'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setUserType('hod')}
              className={`p-3 rounded-lg border-2 ${
                userType === 'hod' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-gray-50'
              }`}
            >
              Faculty / HOD
            </button>
          </div>

          {/* Common Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required className="input" />
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required className="input" />
            <select value={department} onChange={e => setDepartment(e.target.value)} required className="input">
              <option value="">Select Department</option>
              {departments.map(dept => (
                <option key={dept.value} value={dept.value}>
                  {dept.label}
                </option>
              ))}
            </select>
          </div>

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="input w-full pr-12"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2">
              {showPassword ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
            </button>
          </div>

          {/* Student Specific */}
          {userType === 'student' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Registration Number" value={regNo} onChange={e => setRegNo(e.target.value)} required className="input" />
              <input placeholder="Father's Name" value={fathersName} onChange={e => setFathersName(e.target.value)} required className="input" />
              <select value={gender} onChange={e => setGender(e.target.value)} required className="input">
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <input type="date" value={dateOfBirth} onChange={e => setDateOfBirth(e.target.value)} required className="input" />
              <textarea placeholder="Residential Address" value={residentialAddress} onChange={e => setResidentialAddress(e.target.value)} required className="input col-span-2" />
              <input type="tel" placeholder="Mobile" value={mobile} onChange={e => setMobile(e.target.value)} required className="input" />
              <input type="tel" placeholder="Parent's Mobile" value={parentsMobileNo} onChange={e => setParentsMobileNo(e.target.value)} required className="input" />
              <input placeholder="Aadhar Card No" value={aadharCardNo} onChange={e => setAadharCardNo(e.target.value)} required className="input" />
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-medium hover:scale-105 transition-transform"
          >
            {isLoading ? 'Registering...' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
