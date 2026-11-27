// supabase/functions/grade-simulation/index.ts
import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const { studentName, nisn, classCode, durationSeconds, answers, reasoningMap, criticalEvidence } = await req.json();

    const { data: cls, error: clsErr } = await supabase
      .from("classes")
      .select("id, teacher_id, class_name")
      .eq("access_code", classCode)
      .eq("is_active", true)
      .single();
    if (clsErr || !cls) {
      return new Response(JSON.stringify({ error: "Kode kelas tidak valid atau nonaktif." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const qIds = Object.keys(answers);
    const { data: questions, error: qErr } = await supabase
      .from("question_bank")
      .select("id, element_id, question_type, answer_key")
      .in("id", qIds);
    if (qErr || !questions) throw qErr;

    let correctCount = 0;
    const stats: Record<string, number[]> = { EL1:[0,0], EL2:[0,0], EL3:[0,0], EL4:[0,0], PG:[0,0], MCMA:[0,0], KAT:[0,0] };
    const gradedAnswers = questions.map((q) => {
      const userAns = answers[q.id];
      const key = q.answer_key;
      const isCorrect = JSON.stringify(userAns) === JSON.stringify(key);
      if (isCorrect) correctCount++;
      stats[q.element_id][1]++; if (isCorrect) stats[q.element_id][0]++;
      stats[q.question_type][1]++; if (isCorrect) stats[q.question_type][0]++;
      return { question_id: q.id, selected_answer: userAns, reasoning_text: reasoningMap?.[q.id] || "", is_correct: isCorrect };
    });

    const pct = ([c, t]: number[]) => (t ? Math.round((c / t) * 100) : 0);
    const totalScore = Math.round((correctCount / Math.max(questions.length, 1)) * 100);

    const { data: stu } = await supabase.from("students").insert({ student_name: studentName, nisn }).select().single();
    await supabase.from("class_memberships").insert({ class_id: cls.id, student_id: stu.id });
    const { data: sess } = await supabase.from("exam_sessions").insert({
      student_id: stu.id, class_id: cls.id, question_ids: qIds,
      submitted_at: new Date().toISOString(), duration_seconds: durationSeconds, status: "submitted"
    }).select().single();

    await supabase.from("student_answers").insert(gradedAnswers.map((a) => ({ ...a, session_id: sess.id })));
    const { data: result } = await supabase.from("evaluation_results").insert({
      session_id: sess.id, student_id: stu.id, class_id: cls.id,
      total_score: totalScore, correct_count: correctCount,
      score_el1: pct(stats.EL1), score_el2: pct(stats.EL2), score_el3: pct(stats.EL3), score_el4: pct(stats.EL4),
      score_pg: pct(stats.PG), score_mcma: pct(stats.MCMA), score_kat: pct(stats.KAT),
      critical_thinking_evidence: criticalEvidence || []
    }).select().single();

    return new Response(JSON.stringify({ ok: true, result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
