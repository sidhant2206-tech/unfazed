import { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import IntakeForm from './IntakeForm';
import PayButton from './PayButton';

const DATES = Array.from({ length: 14 }, (_, i) =>
  new Date(Date.now() + i * 86400000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }));

export default function SlotPicker({ slug, services }) {
  const durations = [...new Set(services.map((s) => s.duration))];
  const [duration, setDuration] = useState(durations[0] || 60);
  const [date, setDate] = useState(DATES[0]);
  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState('');
  const [message, setMessage] = useState('');
  const [intakeToken, setIntakeToken] = useState('');
  const [booking, setBooking] = useState(null);

  const load = () =>
    api.get(`/scheduling/${slug}/slots`, { params: { date, duration } })
      .then((res) => setSlots(res.data))
      .catch(() => setMessage('Could not load slots'));

  useEffect(() => {
    setSelected('');
    load();
  }, [slug, date, duration]);

  const book = async (e) => {
    e.preventDefault();
    const { name, email } = Object.fromEntries(new FormData(e.target));
    try {
      const res = await api.post(`/scheduling/${slug}/book`, { date, duration, start: selected, name, email });
      setIntakeToken(res.data.intakeToken || '');
      setBooking({ id: res.data.id, email });
      setMessage('Your session is booked!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Booking failed');
    }
    setSelected('');
    load();
  };

  const button = (active) => `border rounded px-3 py-1 ${active ? 'bg-indigo-600 text-white' : ''}`;

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Book a session</h2>
      <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="border rounded p-1">
        {(durations.length ? durations : [60]).map((d) => <option key={d} value={d}>{d} min</option>)}
      </select>
      <div className="flex flex-wrap gap-2">
        {DATES.map((d) => (
          <button key={d} onClick={() => { setDate(d); setMessage(''); }} className={button(d === date)}>
            {new Date(`${d}T00:00`).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {slots.map((s) => (
          <button key={s.start} onClick={() => setSelected(s.start)} className={button(s.start === selected)}>
            {new Date(s.start).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </button>
        ))}
        {!slots.length && <p>No open slots on this day</p>}
      </div>
      {selected && (
        <form onSubmit={book} className="flex flex-wrap gap-2">
          <input name="name" placeholder="Your name" required className="border rounded p-1" />
          <input name="email" type="email" placeholder="Your email" required className="border rounded p-1" />
          <button className="bg-indigo-600 text-white rounded px-4 py-1">Confirm booking</button>
        </form>
      )}
      <p>{message}</p>
      {intakeToken && <IntakeForm key={intakeToken} token={intakeToken} />}
      {booking && <PayButton key={booking.id} sessionId={booking.id} email={booking.email} />}
    </section>
  );
}