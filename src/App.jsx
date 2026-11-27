import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen, ClipboardList, Brain, LayoutDashboard, CheckCircle2,
  XCircle, Clock, Flag, ChevronLeft, ChevronRight, Plus, Printer,
  FileSpreadsheet, Database, ShieldCheck, Lock, LogOut, Award,
  AlertTriangle, Menu, X, Eye, Check, RefreshCw, Layers,
  Play, GraduationCap, Microscope, Dna, Leaf, ArrowRight, Send
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line
} from 'recharts';
import LEARNING_MODULES from './modules/modulesData.json';
import QUESTION_BANK from './questions/questionBank.json';
import CRITICAL_THINKING_TASKS from './questions/criticalThinkingTasks.json';

const ELEMENTS = [{"id":"EL1","short":"Keanekaragaman & Ekologi","name":"Elemen 1: Keanekaragaman Hayati dan Ekologi"},{"id":"EL2","short":"Metabolisme Sel","name":"Elemen 2: Proses-Proses pada Tingkat Seluler (Metabolisme Sel)"},{"id":"EL3","short":"Proses Makhluk Hidup","name":"Elemen 3: Proses-Proses pada Makhluk Hidup (Fisiologi Manusia)"},{"id":"EL4","short":"Keterampilan Proses","name":"Elemen 4: Keterampilan Proses (Inkuiri Ilmiah)"}];
const ELEMENT_MAP = Object.fromEntries(ELEMENTS.map(e => [e.id, e]));
const INDICATORS = [{"id":"IND-01","elementId":"EL1","subElement":"Klasifikasi & Keanekaragaman","label":"Prinsip dasar klasifikasi makhluk hidup dan aturan binomial nomenklatur"},{"id":"IND-02","elementId":"EL1","subElement":"Klasifikasi & Keanekaragaman","label":"Pengelompokan makhluk hidup berdasarkan ciri morfologi, anatomi, fisiologi, dan filogenetik"},{"id":"IND-03","elementId":"EL1","subElement":"Klasifikasi & Keanekaragaman","label":"Tingkat keanekaragaman hayati (gen, jenis, ekosistem) dan biogeografi Indonesia (Wallace-Weber)"},{"id":"IND-04","elementId":"EL1","subElement":"Klasifikasi & Keanekaragaman","label":"Ancaman keanekaragaman hayati serta upaya pelestarian insitu dan eksitu"},{"id":"IND-05","elementId":"EL1","subElement":"Bakteri","label":"Perbandingan struktur bakteri Gram positif dan Gram negatif serta pewarnaan Gram"},{"id":"IND-06","elementId":"EL1","subElement":"Bakteri","label":"Reproduksi aseksual dan rekombinasi genetik bakteri (transformasi, transduksi, konjugasi)"},{"id":"IND-07","elementId":"EL1","subElement":"Bakteri","label":"Peranan bakteri yang menguntungkan bagi manusia di berbagai bidang"},{"id":"IND-08","elementId":"EL1","subElement":"Bakteri","label":"Patogenisitas bakteri merugikan serta mekanisme resistensi dan pengendaliannya"},{"id":"IND-09","elementId":"EL1","subElement":"Ekosistem","label":"Komponen ekosistem, interaksi antarspesies, aliran energi, dan piramida ekologi"},{"id":"IND-10","elementId":"EL1","subElement":"Ekosistem","label":"Daur biogeokimia (karbon, nitrogen, air, fosfor) dalam keseimbangan ekosistem"},{"id":"IND-11","elementId":"EL1","subElement":"Ekosistem","label":"Dampak gangguan lingkungan (eutrofikasi, biomagnifikasi, deforestasi) dan pelestarian ekosistem"},{"id":"IND-12","elementId":"EL2","subElement":"Metabolisme Sel","label":"Sifat, cara kerja enzim, inhibitor, dan faktor yang memengaruhi aktivitas enzim"},{"id":"IND-13","elementId":"EL2","subElement":"Metabolisme Sel","label":"Katabolisme karbohidrat secara aerob (glikolisis, DO, siklus Krebs, STE) dan fermentasi"},{"id":"IND-14","elementId":"EL2","subElement":"Metabolisme Sel","label":"Anabolisme melalui fotosintesis (reaksi terang, siklus Calvin) dan faktor pembatasnya"},{"id":"IND-15","elementId":"EL3","subElement":"Sistem Sirkulasi","label":"Komponen darah, mekanisme pembekuan darah, serta golongan darah ABO dan Rhesus"},{"id":"IND-16","elementId":"EL3","subElement":"Sistem Sirkulasi","label":"Struktur jantung, pembuluh darah, peredaran darah ganda, dan kelainan sistem sirkulasi"},{"id":"IND-17","elementId":"EL3","subElement":"Sistem Respirasi","label":"Mekanisme pernapasan, volume paru-paru, serta pertukaran dan transpor gas O₂ dan CO₂"},{"id":"IND-18","elementId":"EL3","subElement":"Sistem Respirasi","label":"Gangguan sistem respirasi (hipoksia, asidosis, asma, emfisema, keracunan CO)"},{"id":"IND-19","elementId":"EL3","subElement":"Sistem Ekskresi","label":"Struktur nefron ginjal, tahapan pembentukan urin, serta regulasi hormon ADH dan aldosteron"},{"id":"IND-20","elementId":"EL3","subElement":"Sistem Ekskresi","label":"Peran organ ekskresi (hati, paru-paru, kulit) dan analisis diagnostik kelainan urin"},{"id":"IND-21","elementId":"EL3","subElement":"Sistem Koordinasi","label":"Struktur neuron, mekanisme potensial aksi, sinapsis, serta gerak sadar dan refleks"},{"id":"IND-22","elementId":"EL3","subElement":"Sistem Koordinasi","label":"Sistem endokrin (hormon) dan integrasi neuroendokrin dalam homeostasis tubuh"},{"id":"IND-23","elementId":"EL3","subElement":"Sistem Imun","label":"Pertahanan tubuh nonspesifik (barier, fagosit, inflamasi) dan spesifik (limfosit B & T)"},{"id":"IND-24","elementId":"EL3","subElement":"Sistem Imun","label":"Kekebalan aktif-pasif, mekanisme vaksinasi (respons primer-sekunder), dan gangguan imun"},{"id":"IND-25","elementId":"EL3","subElement":"Sistem Reproduksi","label":"Organ reproduksi pria & wanita, gametogenesis, regulasi hormon siklus menstruasi, dan fertilisasi"},{"id":"IND-26","elementId":"EL4","subElement":"Keterampilan Proses","label":"Menentukan pertanyaan ilmiah yang relevan dari suatu percobaan sederhana"},{"id":"IND-27","elementId":"EL4","subElement":"Keterampilan Proses","label":"Merumuskan pertanyaan ilmiah kompleks lintas konsep dan sistem biologi"},{"id":"IND-28","elementId":"EL4","subElement":"Keterampilan Proses","label":"Menentukan metode pengumpulan data yang tepat berdasarkan kegiatan observasi"},{"id":"IND-29","elementId":"EL4","subElement":"Keterampilan Proses","label":"Mengevaluasi kualitas data hasil penelitian dari beberapa eksperimen"},{"id":"IND-30","elementId":"EL4","subElement":"Keterampilan Proses","label":"Menghubungkan hasil analisis data eksperimen dengan hipotesis awal"}];

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

async function sbFetch(path, options = {}) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) throw new Error('Supabase env belum diatur');
  const base = SUPABASE_URL.replace(/\/+$/, '');
  const resp = await fetch(base + path, {
    method: options.method || 'GET',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: 'Bearer ' + (options.token || SUPABASE_ANON_KEY),
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const txt = await resp.text();
  let data = null; try { data = txt ? JSON.parse(txt) : null; } catch { data = txt; }
  if (!resp.ok) throw new Error(data?.msg || data?.message || data?.error_description || ('HTTP ' + resp.status));
  return data;
}

function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function generateSession() {
  const slots = shuffle([...Array(10).fill('PG'), ...Array(10).fill('MCMA'), ...Array(10).fill('KAT')]);
  const picked = INDICATORS.map((ind, idx) => {
    const pool = QUESTION_BANK.filter(q => q.indicatorId === ind.id && q.type === slots[idx]);
    const q = pool[Math.floor(Math.random() * pool.length)];
    const order = shuffle(q.options.map((_, i) => i));
    const options = order.map(i => q.options[i]);
    const answer = q.type === 'PG' ? order.indexOf(q.answer) : q.type === 'MCMA' ? q.answer.map(a => order.indexOf(a)).sort((a,b)=>a-b) : order.map(i => q.answer[i]);
    return { ...q, options, answer };
  });
  return shuffle(picked);
}

function gradeSession(questions, answers) {
  let correctTotal = 0;
  const byType = { PG:{correct:0,total:0}, MCMA:{correct:0,total:0}, KAT:{correct:0,total:0} };
  const byElement = { EL1:{correct:0,total:0}, EL2:{correct:0,total:0}, EL3:{correct:0,total:0}, EL4:{correct:0,total:0} };
  const details = questions.map((q, idx) => {
    const u = answers[q.id];
    let ok = false;
    if (q.type === 'PG') ok = u === q.answer;
    else if (q.type === 'MCMA') { const a = Array.isArray(u)?[...u].sort((x,y)=>x-y):[]; ok = a.length===q.answer.length && a.every((v,i)=>v===q.answer[i]); }
    else { const a = Array.isArray(u)?u:[]; ok = q.answer.every((v,i)=>a[i]===v); }
    if (ok) correctTotal++;
    byType[q.type].total++; if (ok) byType[q.type].correct++;
    byElement[q.elementId].total++; if (ok) byElement[q.elementId].correct++;
    return { number: idx+1, questionId: q.id, indicatorId: q.indicatorId, elementId: q.elementId, type: q.type, userAnswer: u, correctAnswer: q.answer, isCorrect: ok };
  });
  return { score: Math.round((correctTotal / questions.length) * 100), correctTotal, total: questions.length, byType, byElement, details };
}

export default function App() {
  const [tab, setTab] = useState('home');
  const [classes, setClasses] = useState([{ id: 'CLS-DEMO', teacherId: 'T-01', name: 'XII MIPA 1 (Demo)', code: 'BIO12A', year: '2026/2027' }]);
  const [submissions, setSubmissions] = useState([]);
  const [modId, setModId] = useState(1);
  const [simStep, setSimStep] = useState('setup');
  const [stu, setStu] = useState({ name: '', nisn: '', classId: '', code: '' });
  const [qs, setQs] = useState([]);
  const [ans, setAns] = useState({});
  const [reason, setReason] = useState({});
  const [qIdx, setQIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(3600);
  const [result, setResult] = useState(null);
  const [teacher, setTeacher] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [newCls, setNewCls] = useState({ name: '', code: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      sbFetch('/rest/v1/classes?is_active=eq.true&select=*').then(rows => {
        if (Array.isArray(rows) && rows.length) {
          const mapped = rows.map(r => ({ id: r.id, teacherId: r.teacher_id, name: r.class_name, code: r.access_code, year: r.academic_year || '2026/2027' }));
          setClasses(mapped);
          setStu(p => ({ ...p, classId: mapped[0].id }));
        }
      }).catch(() => {});
    } else {
      setStu(p => ({ ...p, classId: 'CLS-DEMO' }));
    }
  }, []);

  useEffect(() => {
    if (simStep !== 'running') return;
    if (secLeft <= 0) { finishExam(); return; }
    const t = setInterval(() => setSecLeft(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [simStep, secLeft]);

  const startExam = (e) => {
    e.preventDefault();
    const cls = classes.find(c => c.id === stu.classId);
    if (!cls || stu.code.trim().toUpperCase() !== cls.code.toUpperCase()) { setMsg('Kode kelas tidak sesuai!'); return; }
    setMsg(''); setQs(generateSession()); setAns({}); setReason({}); setQIdx(0); setSecLeft(3600); setSimStep('running');
  };

  const finishExam = async () => {
    const cls = classes.find(c => c.id === stu.classId) || classes[0];
    const ev = gradeSession(qs, ans);
    const dur = 3600 - secLeft;
    let origin = 'Tersimpan Lokal';
    if (SUPABASE_URL && SUPABASE_ANON_KEY && cls.id !== 'CLS-DEMO') {
      try {
        const sRows = await sbFetch('/rest/v1/students', { method: 'POST', headers: { Prefer: 'return=representation' }, body: { student_name: stu.name, nisn: stu.nisn || '-' } });
        const studentId = sRows[0].id;
        await sbFetch('/rest/v1/class_memberships', { method: 'POST', body: { class_id: cls.id, student_id: studentId } });
        const sesRows = await sbFetch('/rest/v1/exam_sessions', { method: 'POST', headers: { Prefer: 'return=representation' }, body: { student_id: studentId, class_id: cls.id, question_ids: qs.map(q=>q.id), submitted_at: new Date().toISOString(), duration_seconds: dur, status: 'submitted' } });
        const sessionId = sesRows[0].id;
        await sbFetch('/rest/v1/student_answers', { method: 'POST', body: ev.details.map(d => ({ session_id: sessionId, question_id: d.questionId, selected_answer: d.userAnswer ?? null, reasoning_text: reason[d.questionId] || '', is_correct: d.isCorrect })) });
        const pct = (o) => o.total ? Math.round((o.correct/o.total)*100) : 0;
        await sbFetch('/rest/v1/evaluation_results', { method: 'POST', body: { session_id: sessionId, student_id: studentId, class_id: cls.id, total_score: ev.score, correct_count: ev.correctTotal, score_el1: pct(ev.byElement.EL1), score_el2: pct(ev.byElement.EL2), score_el3: pct(ev.byElement.EL3), score_el4: pct(ev.byElement.EL4), score_pg: pct(ev.byType.PG), score_mcma: pct(ev.byType.MCMA), score_kat: pct(ev.byType.KAT) } });
        origin = 'Tersimpan Daring di Supabase';
      } catch (err) { origin = 'Gagal kirim Supabase: ' + err.message; }
    }
    const rec = { id: 'SUB-' + Date.now(), studentName: stu.name, nisn: stu.nisn || '-', classId: cls.id, className: cls.name, classCode: cls.code, submittedAt: new Date().toLocaleString('id-ID'), durationSeconds: dur, ...ev, reasoningNotes: reason, origin };
    setSubmissions(p => [rec, ...p]); setResult({ rec, qs, ans }); setSimStep('result');
  };

  const loginTeacher = async (e) => {
    e.preventDefault(); setMsg('');
    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      try {
        const auth = await sbFetch('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: loginForm.email, password: loginForm.password } });
        const uid = auth.user.id; const tok = auth.access_token;
        const myCls = await sbFetch('/rest/v1/classes?teacher_id=eq.' + uid + '&select=*', { token: tok });
        const resRows = await sbFetch('/rest/v1/evaluation_results?select=*,students(student_name,nisn),classes(class_name,access_code),exam_sessions(submitted_at,duration_seconds)&order=created_at.desc', { token: tok });
        setClasses(myCls.map(r => ({ id: r.id, teacherId: r.teacher_id, name: r.class_name, code: r.access_code, year: r.academic_year || '2026/2027' })));
        setSubmissions(resRows.map(r => ({ id: r.id, studentName: r.students?.student_name || 'Siswa', nisn: r.students?.nisn || '-', classId: r.class_id, className: r.classes?.class_name || '-', classCode: r.classes?.access_code || '-', submittedAt: new Date(r.created_at).toLocaleString('id-ID'), durationSeconds: r.exam_sessions?.duration_seconds || 0, score: Number(r.total_score), correctTotal: r.correct_count, total: 30 })));
        setTeacher({ id: uid, email: auth.user.email, token: tok });
        return;
      } catch (err) { setMsg('Login gagal: ' + err.message); return; }
    }
    if (loginForm.email === 'guru.bio1@sman.sch.id' && loginForm.password === 'Biologi123!') setTeacher({ id: 'T-01', email: loginForm.email });
    else setMsg('Gunakan akun Supabase Anda atau demo: guru.bio1@sman.sch.id / Biologi123!');
  };

  const createClass = async (e) => {
    e.preventDefault(); if (!newCls.name.trim()) return;
    const code = (newCls.code.trim() || ('BIO' + Math.floor(100 + Math.random()*900))).toUpperCase();
    if (SUPABASE_URL && SUPABASE_ANON_KEY && teacher?.token) {
      try {
        const rows = await sbFetch('/rest/v1/classes', { method: 'POST', token: teacher.token, headers: { Prefer: 'return=representation' }, body: { teacher_id: teacher.id, class_name: newCls.name.trim(), access_code: code, is_active: true } });
        setClasses(p => [...p, { id: rows[0].id, teacherId: teacher.id, name: rows[0].class_name, code: rows[0].access_code, year: '2026/2027' }]);
        setNewCls({ name: '', code: '' }); return;
      } catch (err) { setMsg('Gagal buat kelas: ' + err.message); return; }
    }
    setClasses(p => [...p, { id: 'CLS-' + Date.now(), teacherId: teacher.id, name: newCls.name.trim(), code, year: '2026/2027' }]);
    setNewCls({ name: '', code: '' });
  };

  const exportCsv = () => {
    const rows = [['Nama Siswa','NISN','Kelas','Tanggal','Nilai','Benar/30'].join(','), ...submissions.map(s=>[s.studentName,s.nisn,s.className,s.submittedAt,s.score,s.correctTotal+'/30'].join(','))];
    const b = new Blob(['\uFEFF'+rows.join('\n')], {type:'text/csv'});
    const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href=u; a.download='hasil-tka-biologi.csv'; a.click();
  };

  const activeMod = LEARNING_MODULES.find(m => m.id === modId) || LEARNING_MODULES[0];
  return (
    <div className='min-h-screen flex flex-col bg-slate-50 text-slate-900'>
      <header className='bg-white border-b border-sky-100 sticky top-0 z-30 px-4 py-3 flex flex-wrap items-center justify-between gap-2'>
        <div className='flex items-center gap-2 font-extrabold text-sky-950'><Microscope className='w-6 h-6 text-sky-600' /> RUANG TKA BIOLOGI</div>
        <div className='flex flex-wrap gap-1.5'>
          {[['home','Beranda'],['modules','8 Modul'],['simulation','Simulasi 30 Soal'],['critical','Berpikir Kritis'],['teacher','Dasbor Guru']].map(([id,lbl]) => (
            <button key={id} onClick={() => setTab(id)} className={'px-3 py-1.5 rounded-xl text-xs font-bold ' + (tab===id ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-900')}>{lbl}</button>
          ))}
        </div>
      </header>
      <main className='flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6'>
        {msg && <div className='p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold'>{msg}</div>}
        {tab === 'home' && (
          <div className='bg-gradient-to-br from-sky-700 to-blue-950 text-white rounded-3xl p-8 space-y-4'>
            <h1 className='text-3xl font-extrabold'>RUANG TKA BIOLOGI</h1>
            <p className='text-sky-100 text-sm'>Belajar, Berlatih, Berpikir, dan Siap Menghadapi TKA. ({QUESTION_BANK.length} Soal Terkalibrasi • {LEARNING_MODULES.length} Modul Lengkap)</p>
            <div className='flex flex-wrap gap-3'>
              <button onClick={() => setTab('modules')} className='px-5 py-2.5 rounded-xl bg-white text-sky-900 font-bold text-sm'>Buka 8 Modul Materi</button>
              <button onClick={() => setTab('simulation')} className='px-5 py-2.5 rounded-xl bg-sky-500 text-white font-bold text-sm'>Mulai Simulasi 30 Soal</button>
            </div>
          </div>
        )}
        {tab === 'modules' && (
          <div className='grid md:grid-cols-12 gap-5'>
            <div className='md:col-span-4 space-y-2'>
              {LEARNING_MODULES.map(m => (
                <button key={m.id} onClick={() => setModId(m.id)} className={'w-full text-left p-3 rounded-xl border text-xs font-bold ' + (m.id===modId ? 'bg-sky-600 text-white' : 'bg-white')}>{m.title}</button>
              ))}
            </div>
            <div className='md:col-span-8 bg-white rounded-2xl border p-6 space-y-4'>
              <h2 className='text-xl font-extrabold text-sky-950'>{activeMod.title}</h2>
              <p className='text-xs text-slate-500'>{activeMod.subtitle}</p>
              {activeMod.explanation.map((sec, i) => (<div key={i} className='p-3 rounded-xl bg-slate-50'><h3 className='font-bold text-sm text-sky-900'>{sec.heading}</h3><p className='text-xs text-slate-700 mt-1 leading-relaxed'>{sec.body}</p></div>))}
              <div className='p-4 rounded-xl bg-sky-50 text-xs'><strong>Contoh Soal:</strong> {activeMod.workedExample.question}<br/><strong className='text-sky-900'>Pembahasan:</strong> {activeMod.workedExample.solution}</div>
            </div>
          </div>
        )}
        {tab === 'simulation' && (
          <div className='bg-white rounded-2xl border p-6 space-y-4'>
            {simStep === 'setup' && (
              <form onSubmit={startExam} className='max-w-md space-y-3'>
                <h2 className='text-xl font-extrabold text-sky-950'>Identitas Peserta Simulasi</h2>
                <input required placeholder='Nama Lengkap Siswa' value={stu.name} onChange={e=>setStu(p=>({...p,name:e.target.value}))} className='w-full border rounded-xl p-2.5 text-sm' />
                <input placeholder='NISN (Opsional)' value={stu.nisn} onChange={e=>setStu(p=>({...p,nisn:e.target.value}))} className='w-full border rounded-xl p-2.5 text-sm' />
                <select value={stu.classId} onChange={e=>setStu(p=>({...p,classId:e.target.value}))} className='w-full border rounded-xl p-2.5 text-sm'>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input required placeholder='Kode Kelas dari Guru' value={stu.code} onChange={e=>setStu(p=>({...p,code:e.target.value.toUpperCase()}))} className='w-full border rounded-xl p-2.5 text-sm uppercase font-bold' />
                <button type='submit' className='w-full py-3 rounded-xl bg-sky-600 text-white font-bold text-sm'>Mulai Simulasi 30 Soal</button>
              </form>
            )}
            {simStep === 'running' && qs[qIdx] && (() => { const q = qs[qIdx]; const a = ans[q.id]; return (
              <div className='space-y-4'>
                <div className='flex justify-between items-center text-xs font-bold'><span className='px-3 py-1 rounded-lg bg-sky-600 text-white'>Soal {qIdx+1}/30 ({q.type})</span><span>Sisa Waktu: {Math.floor(secLeft/60)}:{String(secLeft%60).padStart(2,'0')}</span></div>
                <div className='p-3 rounded-xl bg-slate-50 text-xs'>{q.stimulus}</div>
                <div className='font-bold text-sm'>{q.question}</div>
                {q.type==='PG' && q.options.map((o,i)=>(<button key={i} onClick={()=>setAns(p=>({...p,[q.id]:i}))} className={'w-full text-left p-3 rounded-xl border text-xs ' + (a===i?'bg-sky-100 border-sky-600 font-bold':'')}>{String.fromCharCode(65+i)}. {o}</button>))}
                {q.type==='MCMA' && q.options.map((o,i)=>{ const arr=Array.isArray(a)?a:[]; const chk=arr.includes(i); return (<button key={i} onClick={()=>setAns(p=>({...p,[q.id]:chk?arr.filter(x=>x!==i):[...arr,i]}))} className={'w-full text-left p-3 rounded-xl border text-xs ' + (chk?'bg-sky-100 border-sky-600 font-bold':'')}>{chk?'[✓] ':'[ ] '}{o}</button>); })}
                {q.type==='KAT' && q.options.map((st,i)=>{ const arr=Array.isArray(a)?a:[]; return (<div key={i} className='flex items-center justify-between gap-2 p-2.5 border rounded-xl text-xs'><span>{st}</span><div className='flex gap-1'>{[0,1].map(v=>(<button key={v} type='button' onClick={()=>{const n=[...arr];n[i]=v;setAns(p=>({...p,[q.id]:n}));}} className={'px-2.5 py-1 rounded border font-bold '+(arr[i]===v?'bg-sky-600 text-white':'')}>{q.categories[v]}</button>))}</div></div>); })}
                <textarea rows={2} placeholder='Alasan / bukti teks jawaban Anda...' value={reason[q.id]||''} onChange={e=>setReason(p=>({...p,[q.id]:e.target.value}))} className='w-full border rounded-xl p-2 text-xs' />
                <div className='flex justify-between'>
                  <button disabled={qIdx===0} onClick={()=>setQIdx(i=>i-1)} className='px-4 py-2 border rounded-xl text-xs font-bold'>Sebelumnya</button>
                  {qIdx<29 ? <button onClick={()=>setQIdx(i=>i+1)} className='px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-bold'>Berikutnya</button> : <button onClick={finishExam} className='px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold'>Kumpulkan & Lihat Nilai</button>}
                </div>
              </div>
            ); })()}
            {simStep === 'result' && result && (
              <div className='space-y-4'>
                <div className='p-5 rounded-2xl bg-sky-900 text-white flex justify-between items-center'><div><div className='font-bold text-lg'>{result.rec.studentName}</div><div className='text-xs text-sky-200'>{result.rec.origin}</div></div><div className='text-4xl font-extrabold'>{result.rec.score}</div></div>
                {result.qs.map((q,i)=>(<div key={q.id} className='p-3 rounded-xl border text-xs space-y-1'><div className='font-bold'>{i+1}. {q.question} ({result.rec.details[i].isCorrect?'Benar':'Salah'})</div><div className='text-slate-600'>Pembahasan: {q.explanation}</div></div>))}
                <button onClick={()=>setSimStep('setup')} className='px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-bold'>Latihan Sesi Baru</button>
              </div>
            )}
          </div>
        )}
        {tab === 'critical' && (
          <div className='space-y-4'>{CRITICAL_THINKING_TASKS.map(t=>(<div key={t.id} className='bg-white rounded-2xl border p-5 space-y-2'><div className='font-extrabold text-sky-950'>{t.title}</div><p className='text-xs text-slate-600 whitespace-pre-line'>{t.context}</p><p className='text-xs font-bold text-sky-800'>{t.modelAnswer}</p></div>))}</div>
        )}
        {tab === 'teacher' && (
          <div className='bg-white rounded-2xl border p-6 space-y-4'>
            {!teacher ? (
              <form onSubmit={loginTeacher} className='max-w-sm space-y-3'>
                <h2 className='text-xl font-extrabold text-sky-950'>Login Dasbor Guru</h2>
                <input type='email' required placeholder='Email Guru' value={loginForm.email} onChange={e=>setLoginForm(p=>({...p,email:e.target.value}))} className='w-full border rounded-xl p-2.5 text-sm' />
                <input type='password' required placeholder='Password' value={loginForm.password} onChange={e=>setLoginForm(p=>({...p,password:e.target.value}))} className='w-full border rounded-xl p-2.5 text-sm' />
                <button type='submit' className='w-full py-2.5 bg-sky-600 text-white rounded-xl font-bold text-sm'>Masuk</button>
              </form>
            ) : (
              <div className='space-y-4'>
                <div className='flex flex-wrap justify-between items-center gap-2'><h2 className='font-extrabold text-lg'>Dasbor Guru ({teacher.email})</h2><div className='flex gap-2'><button onClick={exportCsv} className='px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold'>Unduh Excel/CSV</button><button onClick={()=>window.print()} className='px-3 py-1.5 border rounded-xl text-xs font-bold'>Cetak PDF</button><button onClick={()=>setTeacher(null)} className='px-3 py-1.5 border rounded-xl text-xs font-bold'>Keluar</button></div></div>
                <form onSubmit={createClass} className='flex flex-wrap gap-2'>
                  <input required placeholder='Nama Kelas Baru (misal XII MIPA 1)' value={newCls.name} onChange={e=>setNewCls(p=>({...p,name:e.target.value}))} className='border rounded-xl px-3 py-2 text-xs' />
                  <input placeholder='Kode Akses (misal BIO12A)' value={newCls.code} onChange={e=>setNewCls(p=>({...p,code:e.target.value.toUpperCase()}))} className='border rounded-xl px-3 py-2 text-xs uppercase font-mono' />
                  <button type='submit' className='px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-bold'>+ Buat Kelas</button>
                </form>
                <div className='flex flex-wrap gap-2'>{classes.map(c=>(<span key={c.id} className='px-3 py-1 rounded-full bg-sky-100 text-sky-900 text-xs font-bold'>{c.name} — Kode: {c.code}</span>))}</div>
                <table className='w-full text-xs text-left border'><thead className='bg-sky-50'><tr><th className='p-2'>Nama Siswa</th><th className='p-2'>NISN</th><th className='p-2'>Kelas</th><th className='p-2'>Tanggal</th><th className='p-2'>Nilai</th><th className='p-2'>Benar</th></tr></thead><tbody>{submissions.map(s=>(<tr key={s.id} className='border-t'><td className='p-2 font-bold'>{s.studentName}</td><td className='p-2'>{s.nisn}</td><td className='p-2'>{s.className}</td><td className='p-2'>{s.submittedAt}</td><td className='p-2 font-extrabold text-sky-700'>{s.score}</td><td className='p-2'>{s.correctTotal}/30</td></tr>))}</tbody></table>
              </div>
            )}
          </div>
        )}
      </main>
      <footer className='bg-sky-950 text-sky-200 text-center py-4 text-xs'>RUANG TKA BIOLOGI • Belajar, Berlatih, Berpikir, dan Siap Menghadapi TKA • Design by WAS</footer>
    </div>
  );
}