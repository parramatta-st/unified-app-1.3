import Nav from '../../components/Nav';
import { useEffect, useMemo, useState } from 'react';
import { fetchCSV } from '../../lib/csv';

type Contact = { id:string; firstName:string; lastName:string; parentName:string; parentEmail:string; years:string; pronouns?:string; };
type CurriculumRow = { year:string; subject:string; strand:string; lesson:string; topic:string; template1:string; template2:string; template3:string; };

function substitute(tpl: string, c: Contact, cur: any, tutor: string, centre: string) {
  const name = `${c.firstName} ${c.lastName}`.trim();
  const topic = cur.topic || '';
  const pron = (c.pronouns || 'they/their/are/have').split('/');
  const [they, their, is_are, has_have] = [pron[0]||'they', pron[1]||'their', pron[2]||'are', pron[3]||'have'];
  return tpl
   .replaceAll('{name}', name)
   .replaceAll('{topic}', topic)
   .replaceAll('{they}', they)
   .replaceAll('{their}', their)
   .replaceAll('{is_are}', is_are)
   .replaceAll('{has_have}', has_have)
   .replaceAll('{tutor}', tutor)
   .replaceAll('{centre}', centre);
}

export default function Feedback() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [curriculum, setCurriculum] = useState<CurriculumRow[]>([]);
  const [studentId, setStudentId] = useState('');
  const [year, setYear] = useState('');
  const [subject, setSubject] = useState('');
  const [strand, setStrand] = useState('');
  const [lesson, setLesson] = useState('');
  const [template, setTemplate] = useState('');

  const campusName = process.env.NEXT_PUBLIC_CAMPUS_NAME || 'Success Tutoring';
  const contactsURL = process.env.NEXT_PUBLIC_CONTACTS_CSV_URL!;
  const curriculumURL = process.env.NEXT_PUBLIC_CURRICULUM_CSV_URL!;

  useEffect(()=>{ (async()=>{
    setContacts(await fetchCSV<Contact>(contactsURL));
    setCurriculum(await fetchCSV<CurriculumRow>(curriculumURL));
  })(); },[contactsURL, curriculumURL]);

  const students = contacts;
  const years = Array.from(new Set(curriculum.map(c=>c.year))).sort();
  const subjects = Array.from(new Set(curriculum.filter(c=>!year || c.year===year).map(c=>c.subject))).sort();
  const strands = Array.from(new Set(curriculum.filter(c=>(!year || c.year===year)&&(!subject||c.subject===subject)).map(c=>c.strand))).sort();
  const lessons = Array.from(new Set(curriculum.filter(c=>(!year || c.year===year)&&(!subject||c.subject===subject)&&(!strand||c.strand===strand)).map(c=>c.lesson))).sort();

  const current = useMemo(()=> curriculum.find(c=>c.year===year && c.subject===subject && c.strand===strand && c.lesson===lesson) , [year,subject,strand,lesson]);
  const tutor = typeof window!=='undefined' ? (localStorage.getItem('st_tutor') || '') : '';

  const send = async () => {
    const c = contacts.find(x=>x.id===studentId);
    if (!c || !current) return alert('Pick student and lesson');
    const body = substitute(template || current.template1 || '', c, current, tutor, campusName);
    const res = await fetch('/api/send-feedback', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ to: c.parentEmail, subject: `[${campusName}] ${c.firstName}'s ${current.topic}`, html: `<p>${body.replace(/\n/g,'<br/>')}</p>`, meta:{ studentId, year, subject, strand, lesson, tutor } })});
    const j = await res.json(); if (!j.ok) return alert(j.error || 'Send failed');
    alert('Sent!');
  };

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <Nav />
      <main className="mx-auto max-w-5xl px-4 py-4">
        <h1 className="text-lg font-semibold mb-3">Feedback</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded border border-zinc-200/50 dark:border-zinc-800 p-3 bg-white dark:bg-zinc-900">
            <label className="text-sm">Student</label>
            <input className="w-full mt-1 mb-2 rounded border bg-transparent p-2" placeholder="Search by name…" list="students" onChange={(e)=> setStudentId(e.target.value.split('|')[0])}/>
            <datalist id="students">
              {students.map(s => <option key={s.id} value={`${s.id}|${s.firstName} ${s.lastName}`}>{s.firstName} {s.lastName}</option>)}
            </datalist>

            <div className="grid grid-cols-2 gap-2">
              <select value={year} onChange={(e)=>setYear(e.target.value)} className="rounded border bg-transparent p-2">
                <option value="">Year…</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <select value={subject} onChange={(e)=>setSubject(e.target.value)} className="rounded border bg-transparent p-2">
                <option value="">Subject…</option>
                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={strand} onChange={(e)=>setStrand(e.target.value)} className="rounded border bg-transparent p-2">
                <option value="">Strand…</option>
                {strands.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={lesson} onChange={(e)=>setLesson(e.target.value)} className="rounded border bg-transparent p-2">
                <option value="">Lesson…</option>
                {lessons.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          <div className="rounded border border-zinc-200/50 dark:border-zinc-800 p-3 bg-white dark:bg-zinc-900">
            <label className="text-sm">Templates</label>
            <textarea className="w-full mt-1 h-40 rounded border bg-transparent p-2" value={template || current?.template1 || ''} onChange={(e)=>setTemplate(e.target.value)} />
            <div className="mt-2 text-xs opacity-70">Placeholders: {'{name} {topic} {they} {their} {is_are} {has_have} {tutor} {centre}'}</div>
            <button className="mt-3 rounded bg-orange-600 text-white px-4 py-2" onClick={send}>Send Email</button>
          </div>
        </div>
      </main>
    </div>
  );
}
