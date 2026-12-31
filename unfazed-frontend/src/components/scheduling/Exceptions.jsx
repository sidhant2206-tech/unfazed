import { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
const toIST = (value) => new Date(`${value}:00+05:30`).toISOString();
const showIST = (value) => new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

export default function Exceptions() {
  const [overrides, setOverrides] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/scheduling/availability', auth())
      .then((res) => {
        setOverrides(res.data.overrides || []);
        setBlocked(res.data.blocked || []);
      })
      .catch(() => setMessage('Could not load exceptions'));
  }, []);

  const save = async (changes) => {
    try {
      const res = await api.put('/scheduling/availability', changes, auth());
      setOverrides(res.data.overrides);
      setBlocked(res.data.blocked);
      setMessage('Saved');
    } catch {
      setMessage('Could not save');
    }
  };

  const addOverride = (e) => {
    e.preventDefault();
    const { date, start, end } = Object.fromEntries(new FormData(e.target));
    if (Boolean(start) !== Boolean(end) || (start && start >= end)) {
      return setMessage('Enter a valid start and end, or leave both empty');
    }
    const others = overrides.filter((o) => o.date !== date);
    save({ overrides: [...others, { date, slots: start ? [{ start, end }] : [] }] });
  };

  const addBlock = (e) => {
    e.preventDefault();
    const { from, to } = Object.fromEntries(new FormData(e.target));
    if (from >= to) return setMessage('End must be after start');
    save({ blocked: [...blocked, { start: toIST(from), end: toIST(to) }] });
  };

  const input = 'border rounded p-1';
  const btn = 'bg-indigo-600 text-white rounded px-3 py-1';

  return (
    <div className="max-w-xl mx-auto p-6 space-y-4">
      <h2 className="text-xl font-bold">One-time override</h2>
      <p>Leave the times empty to mark a day off.</p>
      <form onSubmit={addOverride} className="flex flex-wrap gap-2">
        <input type="date" name="date" required className={input} />
        <input type="time" name="start" step="300" className={input} />
        <input type="time" name="end" step="300" className={input} />
        <button className={btn}>Add</button>
      </form>
      {overrides.map((o) => (
        <p key={o.date}>
          {o.date}: {o.slots.map((s) => `${s.start} to ${s.end}`).join(', ') || 'Day off'}
          <button className="text-red-600 ml-3"
            onClick={() => save({ overrides: overrides.filter((x) => x.date !== o.date) })}>Remove</button>
        </p>
      ))}

      <h2 className="text-xl font-bold">Block time</h2>
      <form onSubmit={addBlock} className="flex flex-wrap gap-2">
        <input type="datetime-local" name="from" required className={input} />
        <input type="datetime-local" name="to" required className={input} />
        <button className={btn}>Block</button>
      </form>
      {blocked.map((b) => (
        <p key={b._id}>
          {showIST(b.start)} to {showIST(b.end)}
          <button className="text-red-600 ml-3"
            onClick={() => save({ blocked: blocked.filter((x) => x._id !== b._id) })}>Remove</button>
        </p>
      ))}
      <p>{message}</p>
    </div>
  );
}