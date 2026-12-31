import { useState } from 'react';
import api from '../../api/axiosInstance';

export default function IntakeForm({ token }) {
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    try {
      const res = await api.post('/clients/intake', {
        ...f,
        age: f.age ? Number(f.age) : undefined,
        consent: f.consent === 'on',
        token,
      });
      setMessage(res.data.message);
      setDone(true);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save intake');
    }
  };

  if (done) return <p>{message}</p>;

  const input = 'w-full border rounded p-2';

  return (
    <form onSubmit={submit} className="space-y-2 border rounded p-4">
      <h3 className="text-lg font-bold">Intake form</h3>
      <input name="age" type="number" min="1" max="120" placeholder="Age" className={input} />
      <input name="gender" placeholder="Gender" className={input} />
      <input name="phone" type="tel" placeholder="Phone" className={input} />
      <textarea name="concern" placeholder="What would you like help with?" required className={input} />
      <textarea name="history" placeholder="Any previous therapy or health history" className={input} />
      <label className="flex gap-2">
        <input type="checkbox" name="consent" required />
        I consent to therapy and to my therapist storing these details.
      </label>
      <button className="bg-indigo-600 text-white rounded px-4 py-2">Submit intake</button>
      <p>{message}</p>
    </form>
  );
}