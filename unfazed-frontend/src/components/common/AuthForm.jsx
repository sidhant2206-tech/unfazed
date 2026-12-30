import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axiosInstance';

export default function AuthForm({ isRegister }) {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try {
      const res = await api.post(isRegister ? '/auth/register' : '/auth/login', data);
      localStorage.setItem('token', res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  const input = 'w-full border rounded p-2';

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto mt-20 p-6 space-y-3">
      <h1 className="text-2xl font-bold">{isRegister ? 'Create account' : 'Log in'}</h1>
      {isRegister && <input name="name" placeholder="Full name" required className={input} />}
      <input name="email" type="email" placeholder="Email" required className={input} />
      <input name="password" type="password" placeholder="Password" minLength={6} required className={input} />
      {error && <p className="text-red-600">{error}</p>}
      <button className="w-full bg-indigo-600 text-white rounded p-2">
        {isRegister ? 'Register' : 'Log in'}
      </button>
      <Link to={isRegister ? '/login' : '/register'} className="block text-indigo-600">
        {isRegister ? 'Already have an account? Log in' : 'New here? Register'}
      </Link>
    </form>
  );
}