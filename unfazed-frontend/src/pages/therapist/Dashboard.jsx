import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axiosInstance';

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
const toList = (text) => text.split(',').map((s) => s.trim()).filter(Boolean);

export default function Dashboard() {
  const [me, setMe] = useState(null);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/therapists/me', auth())
      .then((res) => setMe(res.data))
      .catch(() => navigate('/login'));
  }, [navigate]);

  const save = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const services = f.services.split('\n').filter((line) => line.trim()).map((line) => {
      const [title, duration, price] = line.split('|').map((s) => s.trim());
      return { title, duration: Number(duration) || 60, price: Number(price) || 0 };
    });
    try {
      await api.put('/therapists/me', {
        bio: f.bio,
        specializations: toList(f.specializations),
        languages: toList(f.languages),
        services,
      }, auth());
      setMessage('Profile saved');
    } catch {
      setMessage('Could not save profile');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (!me) return <p className="p-8">Loading...</p>;

  const input = 'w-full border rounded p-2';

  return (
    <div className="max-w-xl mx-auto p-6 space-y-3">
      <h1 className="text-2xl font-bold">Welcome, {me.name}</h1>
      <Link to={`/${me.slug}`} className="text-indigo-600">View my public page</Link>
            <Link to="/schedule" className="block text-indigo-600">Set availability</Link>
      <Link to="/clients" className="block text-indigo-600">My clients</Link>
      <Link to="/analytics" className="block text-indigo-600">Analytics</Link>
      <form onSubmit={save} className="space-y-3">
        <textarea name="bio" placeholder="About you" defaultValue={me.bio} className={input} />
        <input name="specializations" placeholder="Specializations (comma separated)"
          defaultValue={me.specializations.join(', ')} className={input} />
        <input name="languages" placeholder="Languages (comma separated)"
          defaultValue={me.languages.join(', ')} className={input} />
        <textarea name="services" rows={3} placeholder="One per line: Title | minutes | price"
          defaultValue={me.services.map((s) => `${s.title} | ${s.duration} | ${s.price}`).join('\n')}
          className={input} />
        <button className="bg-indigo-600 text-white rounded px-4 py-2">Save</button>
      </form>
      {message && <p>{message}</p>}
      <button onClick={logout} className="text-red-600">Log out</button>
    </div>
  );
}