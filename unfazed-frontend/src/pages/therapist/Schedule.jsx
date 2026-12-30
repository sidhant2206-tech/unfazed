import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

export default function Schedule() {
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/scheduling/availability', auth())
      .then((res) => setData(res.data))
      .catch(() => setMessage('Please log in again'));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const weekly = DAYS.map((_, day) => ({ day, start: f.get(`start${day}`), end: f.get(`end${day}`) }))
      .filter((w) => w.start && w.end);
    try {
      await api.put('/scheduling/availability', { weekly, bufferMinutes: Number(f.get('buffer')) }, auth());
      setMessage('Availability saved');
    } catch {
      setMessage('Could not save availability');
    }
  };

  if (!data) return <p className="p-8">{message || 'Loading...'}</p>;

  return (
    <form onSubmit={save} className="max-w-xl mx-auto p-6 space-y-3">
      <h1 className="text-2xl font-bold">Weekly availability</h1>
      {DAYS.map((name, day) => {
        const w = data.weekly.find((x) => x.day === day);
        return (
          <div key={name} className="flex gap-2 items-center">
            <span className="w-28">{name}</span>
            <input type="time" step="300" name={`start${day}`} defaultValue={w?.start} className="border rounded p-1" />
            <input type="time" step="300" name={`end${day}`} defaultValue={w?.end} className="border rounded p-1" />
          </div>
        );
      })}
      <label className="block">Buffer (minutes)
        <input type="number" name="buffer" min="0" max="60" step="5"
          defaultValue={data.bufferMinutes || 0} className="border rounded p-1 ml-2" />
      </label>
      <button className="bg-indigo-600 text-white rounded px-4 py-2">Save</button>
      <p>{message}</p>
      <Link to="/dashboard" className="text-indigo-600">Back to dashboard</Link>
    </form>
  );
}