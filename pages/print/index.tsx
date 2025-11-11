import Nav from '../../components/Nav';
import { useEffect, useMemo, useState } from 'react';
import { fetchCSV } from '../../lib/csv';

type Item = { id:number; subject:string; topic:string; year:string; type:string; name:string; page_count:number; };
type Contact = { id:string; firstName:string; lastName:string; years:string; };

const infer = (r:any) => ({ ...r, type: r.type ?? r.item_type ?? 'Unknown', name: r.name ?? r.item_name ?? 'Untitled' });

export default function Print() {
  const [catalog, setCatalog] = useState<Item[]>([]);
  const [status, setStatus] = useState<string>('…');
  const [student, setStudent] = useState<string>('');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [year, setYear] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [topic, setTopic] = useState<string>('');

  useEffect(()=>{ (async()=>{
    setStatus('Checking…');
    const h = await fetch('/api/print-proxy?action=health').then(r=>r.json()).catch(()=>({ok:false}));
    setStatus(h?.ok ? `🟢 Connected · ${h.printer || ''}` : '🔴 Not connected');

    const k = await fetch('/api/print-proxy?action=catalog').then(r=>r.json()).catch(()=>({items:[]}));
    const items = (k.items || []).map(infer);
    setCatalog(items);

    const cu = process.env.NEXT_PUBLIC_CONTACTS_CSV_URL!;
    const rows = await fetchCSV<Contact>(cu);
    setContacts(rows);
  })(); },[]);

  const years = useMemo(() => Array.from(new Set(catalog.map(i=>i.year))).sort(), [catalog]);
  const subjects = useMemo(() => Array.from(new Set(catalog.filter(i=>!year||i.year===year).map(i=>i.subject))).sort(), [catalog, year]);
  const topics = useMemo(() => Array.from(new Set(catalog.filter(i=>(!year||i.year===year)&&(!subject||i.subject===subject)).map(i=>i.topic))).sort(), [catalog, year, subject]);
  const items = useMemo(() => catalog.filter(i => (!year||i.year===year) && (!subject||i.subject===subject) && (!topic||i.topic===topic)), [catalog, year, subject, topic]);

  const printOne = async (id:number, qty=1) => {
    const res = await fetch('/api/print-proxy?action=print', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ material_id: id, qty, student })});
    const j = await res.json(); if (!j.ok) return alert(j.error || 'Failed');
    await fetch('/api/log-print', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ when:new Date().toISOString(), kind:'single', student, tutor: localStorage.getItem('st_tutor')||'', year, subject, topic, types:[items.find(x=>x.id===id)?.type], qty, printer: status, ok:j.ok })});
  };

  const printTopic = async (qty=1) => {
    const res = await fetch('/api/print-proxy?action=print-topic', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ year, subject, topic, qty, types:['Lesson','Revision','Homework'], student })});
    const j = await res.json(); if (!j.ok) return alert(j.error || 'Failed');
    await fetch('/api/log-print', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ when:new Date().toISOString(), kind:'topic', student, tutor: localStorage.getItem('st_tutor')||'', year, subject, topic, types:['Lesson','Revision','Homework'], qty, printer: status, ok:j.ok })});
    alert(`Printed ${j.count} items`);
  };

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <Nav />
      <main className="mx-auto max-w-5xl px-4 py-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h1 className="text-lg font-semibold">Print</h1>
          <div className="text-xs opacity-80">{status}</div>
        </div>

        <div className="rounded-xl p-3 bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 mb-3">
          <label className="block text-sm">Student (for logs/tracking)</label>
          <input list="students" className="mt-1 w-full rounded border bg-transparent p-2" placeholder="Search student…" onChange={(e)=> setStudent(e.target.value.split('|')[1] || e.target.value)} />
          <datalist id="students">
            {contacts.map(c => <option key={c.id} value={`${c.id}|${c.firstName} ${c.lastName}`}>{c.firstName} {c.lastName}</option>)}
          </datalist>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
          <select value={year} onChange={(e)=>setYear(e.target.value)} className="rounded border bg-transparent p-2">
            <option value="">Year…</option>{years.map(y => <option key={y}>{y}</option>)}
          </select>
          <select value={subject} onChange={(e)=>setSubject(e.target.value)} className="rounded border bg-transparent p-2">
            <option value="">Subject…</option>{subjects.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={topic} onChange={(e)=>setTopic(e.target.value)} className="rounded border bg-transparent p-2">
            <option value="">Topic…</option>{topics.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>

        <div className="mb-2 flex items-center gap-2">
          <button className="rounded bg-orange-600 text-white px-4 py-2 disabled:opacity-50" disabled={!year||!subject||!topic} onClick={()=>printTopic(1)}>Print Topic (L/R/H)</button>
        </div>

        <div className="rounded-xl overflow-hidden border border-zinc-200/50 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead className="bg-zinc-100/70 dark:bg-zinc-800/60">
              <tr>
                <th className="text-left p-2">Type</th>
                <th className="text-left p-2">Name</th>
                <th className="text-right p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id} className="border-t border-zinc-200/50 dark:border-zinc-800">
                  <td className="p-2">{it.type}</td>
                  <td className="p-2">{it.name}</td>
                  <td className="p-2 text-right">
                    <button className="rounded border border-zinc-500/30 px-3 py-1 hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={()=>printOne(it.id,1)}>Print</button>
                  </td>
                </tr>
              ))}
              {!items.length && <tr><td className="p-3 text-center opacity-60" colSpan={3}>No items.</td></tr>}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
