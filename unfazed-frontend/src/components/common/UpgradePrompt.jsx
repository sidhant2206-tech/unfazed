export default function UpgradePrompt({ message, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-sm space-y-3 text-center">
        <h2 className="text-xl font-bold">⭐ Upgrade to Pro</h2>
        <p>{message}</p>
        <p>Pro gives unlimited active clients, revenue analytics and session packages.</p>
        <button onClick={onClose} className="bg-indigo-600 text-white rounded px-4 py-2">Got it</button>
      </div>
    </div>
  );
}