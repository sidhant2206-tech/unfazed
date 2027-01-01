import { useState } from 'react';
import api from '../../api/axiosInstance';

const loadCheckout = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });

export default function PayButton({ sessionId, email, packageId, name }) {
  const [message, setMessage] = useState('');
  const [paid, setPaid] = useState(false);
  const [invoice, setInvoice] = useState('');

  const pay = async () => {
    try {
      await loadCheckout();
      const { data } = packageId
        ? await api.post('/payments/package-order', { packageId, name, email })
        : await api.post('/payments/order', { sessionId, email });
      new window.Razorpay({
        key: data.keyId,
        order_id: data.orderId,
        name: 'Unfazed',
        description: packageId ? 'Session package' : 'Therapy session',
        prefill: { email, contact: '+919876543210' },
        handler: async (response) => {
          try {
            const res = await api.post('/payments/verify', response);
            setMessage(res.data.message);
            setPaid(true);
            setInvoice(res.data.invoiceToken);
          } catch {
            setMessage('Payment verification failed');
          }
        },
      }).open();
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Could not start payment');
    }
  };

  return (
    <div className="space-y-2">
      {!paid && (
        <button onClick={pay} className="bg-green-600 text-white rounded px-4 py-2">Pay now</button>
      )}
      <p>{message}</p>
      {invoice && (
        <a href={`${api.defaults.baseURL}/payments/invoice?token=${invoice}`} className="text-indigo-600">
          Download invoice
        </a>
      )}
    </div>
  );
}