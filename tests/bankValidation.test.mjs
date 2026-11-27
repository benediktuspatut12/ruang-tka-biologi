import fs from 'node:fs';
const questions = JSON.parse(fs.readFileSync(new URL('../src/questions/questionBank.json', import.meta.url), 'utf8'));
const modules = JSON.parse(fs.readFileSync(new URL('../src/modules/modulesData.json', import.meta.url), 'utf8'));
if (modules.length !== 8) throw new Error('Harus ada 8 modul!');
if (questions.length !== 150) throw new Error('Harus ada tepat 150 soal!');
const countType = (t) => questions.filter(q => q.type === t).length;
if (countType('PG') !== 50 || countType('MCMA') !== 50 || countType('KAT') !== 50) {
  throw new Error('Distribusi tipe harus tepat 50 PG, 50 MCMA, 50 KAT!');
}
const indCounts = {};
questions.forEach(q => { indCounts[q.indicatorId] = (indCounts[q.indicatorId] || 0) + 1; });
if (Object.keys(indCounts).length !== 30 || Object.values(indCounts).some(c => c !== 5)) {
  throw new Error('Harus tepat 30 indikator dengan 5 soal per indikator!');
}
console.log('SEMUA PENGUJIAN LULUS: 8 Modul, 150 Soal (50 PG, 50 MCMA, 50 KAT), 30 Indikator x 5 Soal.');
