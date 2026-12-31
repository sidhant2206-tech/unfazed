import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/clients', auth())
      .then((res) => setClients(res.data))
      .catch(() => setError('Could not load clients. Please log in again.'));
  }, []);

  const value = (c) => (sort === 'status' ? c.status || 'new' : c[sort] || '');
  const rows = clients
    .filter((c) => `${c.name} ${c.email} ${c.status || 'new'} ${(c.tags || []).join(' ')}`
      .toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => value(a).localeCompare(value(b)));

  const head = (key, label) => (
    <th className="p-2 text-left cursor-pointer" onClick={() => setSort(key)}>
      {label}{sort === key ? ' ▲' : ''}
    </th>
  );

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-3">
      <h1 className="text-2xl font-bold">Clients</h1>
      <input placeholder="Search by name, email, status or tag" value={search}
        onChange={(e) => setSearch(e.target.value)} className="w-full border rounded p-2" />
      <table className="w-full border">
        <thead className="border-b">
          <tr>
            {head('name', 'Name')}
            {head('lastSession', 'Last session')}
            {head('status', 'Status')}
            <th className="p-2 text-left">Tags</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c._id} className="border-b">
              <td className="p-2"><Link to={`/clients/${c._id}`} className="text-indigo-600">{c.name}</Link></td>
              <td className="p-2">{c.lastSession ? new Date(c.lastSession).toLocaleDateString('en-IN') : '-'}</td>
              <td className="p-2">{c.status || 'new'}</td>
              <td className="p-2">{(c.tags || []).join(', ') || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{error}</p>
      <Link to="/dashboard" className="text-indigo-600">Back to dashboard</Link>
    </div>
  );
}