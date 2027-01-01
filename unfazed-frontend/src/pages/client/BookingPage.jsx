import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/axiosInstance';
import SlotPicker from '../../components/scheduling/SlotPicker';
import PackageList from '../../components/payments/PackageList';

export default function BookingPage() {
  const { slug } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/therapists/public/${slug}`)
      .then((res) => setProfile(res.data))
      .catch(() => setError('Profile not found'));
  }, [slug]);

  if (error) return <p className="p-8">{error}</p>;
  if (!profile) return <p className="p-8">Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <header className="bg-indigo-600 text-white rounded p-8">
        <h1 className="text-3xl font-bold">{profile.name}</h1>
        <p>{profile.languages.join(', ')}</p>
      </header>
      <section>
        <h2 className="text-xl font-bold">About</h2>
        <p>{profile.bio}</p>
      </section>
      <section>
        <h2 className="text-xl font-bold">Specializations</h2>
        <p>{profile.specializations.join(', ')}</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">Services</h2>
        {profile.services.map((s) => (
          <div key={s._id} className="border rounded p-4">
            <h3 className="font-semibold">{s.title}</h3>
            <p>{s.duration} min · ₹{s.price}</p>
          </div>
        ))}
      </section>
      <PackageList slug={slug} />
      <SlotPicker slug={slug} services={profile.services} />
    </div>
  );
}