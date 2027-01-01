import { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import api from '../../api/axiosInstance';

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

export function NoteView({ content }) {
  const editor = useEditor({ extensions: [StarterKit], content, editable: false });
  return <EditorContent editor={editor} />;
}

export default function Notes({ clientId }) {
  const [notes, setNotes] = useState([]);
  const [type, setType] = useState('private');
  const [link, setLink] = useState('');
  const [message, setMessage] = useState('');
  const editor = useEditor({ extensions: [StarterKit], content: '' });

  const load = () =>
    api.get(`/notes/client/${clientId}`, auth())
      .then((res) => setNotes(res.data))
      .catch(() => setMessage('Could not load notes'));

  useEffect(() => { load(); }, [clientId]);

  const save = async () => {
    if (!editor || editor.isEmpty) return setMessage('Write something first');
    try {
      await api.post(`/notes/client/${clientId}`, { type, content: editor.getJSON() }, auth());
      editor.commands.clearContent();
      setMessage('Note saved');
      load();
    } catch {
      setMessage('Could not save note');
    }
  };

  const share = async () => {
    try {
      const res = await api.post(`/notes/portal-link/${clientId}`, {}, auth());
      setLink(`${window.location.origin}/portal?token=${res.data.token}`);
    } catch {
      setMessage('Could not create link');
    }
  };

  const tool = (label, run) => (
    <button type="button" onClick={run} className="border rounded px-3 py-1">{label}</button>
  );

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Notes</h2>
      <div className="flex gap-2">
        {tool('Bold', () => editor.chain().focus().toggleBold().run())}
        {tool('Italic', () => editor.chain().focus().toggleItalic().run())}
        {tool('List', () => editor.chain().focus().toggleBulletList().run())}
      </div>
      <EditorContent editor={editor} className="border rounded p-2" />
      <div className="flex gap-2">
        <select value={type} onChange={(e) => setType(e.target.value)} className="border rounded p-1">
          <option value="private">Private (only me)</option>
          <option value="shared">Shared with client</option>
        </select>
        <button onClick={save} className="bg-indigo-600 text-white rounded px-4 py-1">Save note</button>
        <button onClick={share} className="border rounded px-3 py-1">Get client portal link</button>
      </div>
      <p>{message}</p>
      {link && <a href={link} target="_blank" rel="noreferrer" className="text-indigo-600 break-all">{link}</a>}
      {notes.map((n) => (
        <div key={n._id} className="border rounded p-3">
          <p className="text-sm font-semibold">
            {n.type.toUpperCase()} · {new Date(n.createdAt).toLocaleString('en-IN')}
          </p>
          <NoteView content={n.content} />
        </div>
      ))}
    </section>
  );
}