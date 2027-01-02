import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axiosInstance';
import { NoteView } from '../../components/notes/Notes';
import ChatWindow from '../../components/chat/ChatWindow';

export default function ClientPortal() {
  const [params] = useSearchParams();
  const [notes, setNotes] = useState([]);
  const [message, setMessage] = useState('Loading...');

  useEffect(() => {
    api.get('/notes/portal', { headers: { Authorization: `Bearer ${params.get('token')}` } })
      .then((res) => {
        setNotes(res.data);
        setMessage(res.data.length ? '' : 'No shared notes yet');
      })
      .catch(() => setMessage('This link is invalid or expired'));
  }, [params]);

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-3">
      <h1 className="text-2xl font-bold">Your shared notes</h1>
      <p>{message}</p>
      {notes.map((n) => (
        <div key={n._id} className="border rounded p-3">
          <p className="text-sm">{new Date(n.createdAt).toLocaleString('en-IN')}</p>
          <NoteView content={n.content} />
        </div>
      ))}
      <ChatWindow token={params.get('token')} />
    </div>
  );
}