import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/axiosInstance';
import Notes from '../../components/notes/Notes';
import ChatWindow from '../../components/chat/ChatWindow';
import UpgradePrompt from '../../components/common/UpgradePrompt';

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
const showIST = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

export default function ClientProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');
  const [upgrade, setUpgrade] = useState('');

  useEffect(() => {
    api.get(`/clients/${id}`, auth())
      .then((res) => setData(res.data))
      .catch(() => setMessage('Could not load client'));
  }, [id]);

  const save = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    try {
      await api.put(`/clients/${id}`, {
        status: f.status,
        tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean),
      }, auth());
      setMessage('Saved');
    } catch (err) {
      if (err.response?.data?.upgrade) setUpgrade(err.response.data.message);
      setMessage(err.response?.data?.message || 'Could not save');
    }
  };

  if (!data) return <p className="p-8">{message || 'Loading...'}</p>;
  const { client, sessions } = data;

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">{client.name}</h1>
      <p>{client.email}</p>
      <form onSubmit={save} className="flex flex-wrap gap-2">
        <select name="status" defaultValue={client.status} className="border rounded p-1">
          <option value="new">new</option>
          <option value="active">active</option>
          <option value="inactive">inactive</option>
        </select>
        <input name="tags" placeholder="Tags (comma separated)"
          defaultValue={(client.tags || []).join(', ')} className="border rounded p-1" />
        <button className="bg-indigo-600 text-white rounded px-3 py-1">Save</button>
      </form>
      <p>{message}</p>

      <h2 className="text-xl font-bold">Sessions</h2>
      {sessions.map((s) => <p key={s._id}>{showIST(s.start)} ({s.status})</p>)}
      {!sessions.length && <p>No sessions yet</p>}

      <h2 className="text-xl font-bold">Intake</h2>
      {client.intake?.submittedAt ? (
        <div>
          <p>Age: {client.intake.age}</p>
          <p>Gender: {client.intake.gender}</p>
          <p>Phone: {client.intake.phone}</p>
          <p>Concern: {client.intake.concern}</p>
          <p>History: {client.intake.history}</p>
          <p>Consent given: {client.consent?.acceptedAt ? showIST(client.consent.acceptedAt) : 'No'}</p>
        </div>
      ) : <p>Intake not submitted yet</p>}

      <Notes clientId={id} />
      <ChatWindow token={localStorage.getItem('token')} clientId={id} />
      {upgrade && <UpgradePrompt message={upgrade} onClose={() => setUpgrade('')} />}

      <Link to="/clients" className="text-indigo-600">Back to clients</Link>
    </div>
  );
}