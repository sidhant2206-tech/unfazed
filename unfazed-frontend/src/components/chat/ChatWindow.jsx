import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../../api/axiosInstance';

export default function ChatWindow({ token, clientId }) {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('Connecting...');
  const socket = useRef(null);
  const me = clientId ? 'therapist' : 'client';

  useEffect(() => {
    const s = io(api.defaults.baseURL.replace('/api', ''), { auth: { token, clientId } });
    socket.current = s;
    s.on('connect', () => setStatus(''));
    s.on('connect_error', () => setStatus('Chat is not available'));
    s.on('history', setMessages);
    s.on('message', (m) => setMessages((all) => [...all, m]));
    return () => s.disconnect();
  }, [token, clientId]);

  const send = (e) => {
    e.preventDefault();
    socket.current.emit('message', e.target.text.value);
    e.target.reset();
  };

  return (
    <section className="space-y-2">
      <h2 className="text-xl font-bold">💬 Chat</h2>
      <p>{status}</p>
      <div className="border rounded p-3 h-60 overflow-y-auto space-y-2">
        {messages.map((m) => (
          <div key={m._id} className={m.sender === me ? 'text-right' : 'text-left'}>
            <span className={`inline-block rounded-2xl px-3 py-1 ${m.sender === me ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
              {m.text}
            </span>
          </div>
        ))}
      </div>
      <form onSubmit={send} className="flex gap-2">
        <input name="text" placeholder="Type a message" required maxLength={1000} className="border rounded p-2 flex-1" />
        <button className="bg-indigo-600 text-white rounded px-4">Send</button>
      </form>
    </section>
  );
}