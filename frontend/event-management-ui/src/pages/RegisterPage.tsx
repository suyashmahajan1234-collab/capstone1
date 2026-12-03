import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, AlertCircle, Calendar, UserCheck } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'Participant' | 'EventOrganiser'>('Participant');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      await register({
        fullName,
        email,
        password,
        confirmPassword,
        role,
      });
      navigate(role === 'EventOrganiser' ? '/organiser' : '/participant');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please check form inputs.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[24px] border border-black/[0.06] shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-gradient-to-br from-[#1D1D1F] to-[#3A3A3C] rounded-2xl flex items-center justify-center text-white mx-auto shadow-sm">
            <Calendar className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">Create an Account</h2>
          <p className="text-sm text-[#6E6E73]">Join the VerveHub platform</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-[#6E6E73] uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#86868B] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#F5F5F7] border border-transparent text-sm text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/25 focus:border-[#0071E3] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6E6E73] uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#86868B] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex.rivera@example.com"
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#F5F5F7] border border-transparent text-sm text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/25 focus:border-[#0071E3] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6E6E73] uppercase tracking-wider mb-1.5">
              Account Role
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('Participant')}
                className={`py-2 px-3 text-xs font-semibold rounded-full border flex items-center justify-center space-x-2 transition ${
                  role === 'Participant'
                    ? 'bg-[#0071E3]/10 border-[#0071E3] text-[#0071E3]'
                    : 'bg-[#F5F5F7] border-transparent text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Participant</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('EventOrganiser')}
                className={`py-2 px-3 text-xs font-semibold rounded-full border flex items-center justify-center space-x-2 transition ${
                  role === 'EventOrganiser'
                    ? 'bg-[#0071E3]/10 border-[#0071E3] text-[#0071E3]'
                    : 'bg-[#F5F5F7] border-transparent text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Event Organiser</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6E6E73] uppercase tracking-wider mb-1.5">
              Password (Min. 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#86868B] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#F5F5F7] border border-transparent text-sm text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/25 focus:border-[#0071E3] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6E6E73] uppercase tracking-wider mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#86868B] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#F5F5F7] border border-transparent text-sm text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/25 focus:border-[#0071E3] transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#0071E3] text-white rounded-full font-semibold text-sm hover:bg-[#0077ED] transition disabled:opacity-50 shadow-sm"
          >
            {isLoading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <p className="text-center text-xs text-[#6E6E73]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#0071E3] font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
