import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertCircle, Calendar } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillCredentials = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[24px] border border-black/[0.06] shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-gradient-to-br from-[#1D1D1F] to-[#3A3A3C] rounded-2xl flex items-center justify-center text-white mx-auto shadow-sm">
            <Calendar className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">Welcome Back</h2>
          <p className="text-sm text-[#6E6E73]">Sign in to your VerveHub account</p>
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
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#86868B] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@xyzevents.com"
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#F5F5F7] border border-transparent text-sm text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/25 focus:border-[#0071E3] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#6E6E73] uppercase tracking-wider mb-1.5">
              Password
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

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#0071E3] text-white rounded-full font-semibold text-sm hover:bg-[#0077ED] transition disabled:opacity-50 shadow-sm"
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Quick-Fill Demo Credentials */}
        <div className="pt-4 border-t border-black/[0.06]">
          <p className="text-xs font-medium text-[#86868B] mb-2.5 text-center">Capstone Evaluator Demo Logins</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillCredentials('admin@xyzevents.com', 'Admin@123')}
              className="py-1.5 px-2 bg-[#F5F5F7] hover:bg-[#0071E3]/10 hover:text-[#0071E3] text-[#1D1D1F] border border-black/[0.06] rounded-full text-xs font-medium transition"
            >
              Super Admin
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('organiser@xyzevents.com', 'Organiser@123')}
              className="py-1.5 px-2 bg-[#F5F5F7] hover:bg-[#0071E3]/10 hover:text-[#0071E3] text-[#1D1D1F] border border-black/[0.06] rounded-full text-xs font-medium transition"
            >
              Organiser
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('participant@xyzevents.com', 'Participant@123')}
              className="py-1.5 px-2 bg-[#F5F5F7] hover:bg-[#0071E3]/10 hover:text-[#0071E3] text-[#1D1D1F] border border-black/[0.06] rounded-full text-xs font-medium transition"
            >
              Participant
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[#6E6E73]">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#0071E3] font-semibold hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};
