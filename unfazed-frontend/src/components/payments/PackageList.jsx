import { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import PayButton from '../scheduling/PayButton';

export default function PackageList({ slug }) {
  const [packages, setPackages] = useState([]);
  const [selected, setSelected] = useState('');
  const [buyer, setBuyer] = useState(null);

  useEffect(() => {
    api.get(`/payments/packages/${slug}`).then((res) => setPackages(res.data)).catch(() => {});
  }, [slug]);

  if (!packages.length) return null;

  const submit = (e) => {
    e.preventDefault();
    setBuyer(Object.fromEntries(new FormData(e.target)));
  };

  return (
    <section className="space-y-2">
      <h2 className="text-xl font-bold">Session packages</h2>
      {packages.map((p) => (
        <div key={p._id} className="border rounded p-4">
          <p>{p.sessions} sessions × ₹{p.perSessionRate} = ₹{p.sessions * p.perSessionRate}</p>
          <p>{p.duration} min each · valid for {p.validityDays} days</p>
          <button onClick={() => { setSelected(p._id); setBuyer(null); }} className="text-indigo-600">
            Buy package
          </button>
        </div>
      ))}
      {selected && (
        <form onSubmit={submit} className="flex flex-wrap gap-2">
          <input name="name" placeholder="Your name" required className="border rounded p-1" />
          <input name="email" type="email" placeholder="Your email" required className="border rounded p-1" />
          <button className="bg-indigo-600 text-white rounded px-4 py-1">Continue</button>
        </form>
      )}
      {buyer && <PayButton key={selected + buyer.email} packageId={selected} {...buyer} />}
    </section>
  );
}