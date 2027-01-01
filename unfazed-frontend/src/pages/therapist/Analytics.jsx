import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../api/axiosInstance';
import UpgradePrompt from '../../components/common/UpgradePrompt';

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [locked, setLocked] = useState('');
  const [popup, setPopup] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/analytics/summary', auth())
      .then((res) => setSummary(res.data))
      .catch(() => setError('Please log in again'));
    api.get('/analytics/revenue', auth())
      .then((res) => setRevenue(res.data))
      .catch((err) => {
        if (err.response?.data?.upgrade) {
          setLocked(err.response.data.message);
          setPopup(true);
        }
      });
  }, []);

  if (!summary) return <p className="p-8">{error || 'Loading...'}</p>;

  const card = 'border rounded p-4 flex-1 text-center';

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <div className="flex gap-3">
        <div className={card}><p className="text-3xl font-bold">{summary.activeClients}</p>Active clients</div>
        <div className={card}><p className="text-3xl font-bold">{summary.noShowRate}%</p>No-show rate</div>
      </div>
      <h2 className="text-xl font-bold">Revenue trend</h2>
      {locked ? (
        <button onClick={() => setPopup(true)} className="border rounded p-6 w-full">🔒 {locked}</button>
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={revenue}>
            <XAxis dataKey="_id" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
      <h2 className="text-xl font-bold">Recent payments</h2>
      {summary.payments.map((p) => (
        <p key={p._id} className="border rounded p-2">
          {p.clientId?.name} · ₹{p.amount} · {p.status === 'paid' ? '✅ Paid' : '⏳ Pending'}
        </p>
      ))}
      <Link to="/dashboard" className="text-indigo-600">Back to dashboard</Link>
      {popup && <UpgradePrompt message={locked} onClose={() => setPopup(false)} />}
    </div>
  );
}