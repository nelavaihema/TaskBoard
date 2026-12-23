import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const submit = async (event) => {
    event.preventDefault();
    if (!form.email || !form.password)
      return toast.error('Email and password are required');
    try {
      await login(form);
      toast.success('Welcome back');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to sign in');
    }
  };
  return (
    <div className="auth-page">
      <div className="auth-aside">
        <span className="brand-mark">
          <CheckSquare size={22} />
        </span>
        <p className="eyebrow">A calmer way to work</p>
        <h1>Make space for the work that matters.</h1>
        <p>Keep your commitments visible, focused, and moving forward.</p>
      </div>
      <main className="auth-card">
        <p className="eyebrow">Welcome back</p>
        <h2>Sign in to TaskFlow</h2>
        <p className="muted">Your personal command center awaits.</p>
        <form onSubmit={submit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Your password"
            />
          </label>
          <button className="button primary wide" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
            <ArrowRight size={17} />
          </button>
        </form>
        <p className="auth-switch">
          New to TaskFlow? <Link to="/register">Create an account</Link>
        </p>
      </main>
    </div>
  );
}
