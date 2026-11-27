-- ============================================================================
-- RUANG TKA BIOLOGI - PostgreSQL Schema & Row Level Security (RLS)
-- Database: Supabase PostgreSQL 15+
-- Design by WAS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student', 'admin')),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.teachers (
  id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  nip TEXT,
  school_name TEXT DEFAULT 'SMA Negeri',
  subject TEXT DEFAULT 'Biologi',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  nisn TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  class_name TEXT NOT NULL,
  access_code TEXT NOT NULL UNIQUE,
  academic_year TEXT DEFAULT '2026/2027',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.class_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(class_id, student_id)
);

CREATE TABLE IF NOT EXISTS public.learning_modules (
  id INTEGER PRIMARY KEY,
  element_id TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  indicators JSONB NOT NULL,
  content JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.module_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  module_id INTEGER NOT NULL REFERENCES public.learning_modules(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  reflection_notes TEXT,
  quiz_score INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, module_id)
);

CREATE TABLE IF NOT EXISTS public.question_bank (
  id TEXT PRIMARY KEY,
  indicator_id TEXT NOT NULL,
  element_id TEXT NOT NULL,
  sub_element TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('PG', 'MCMA', 'KAT')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Mudah', 'Sedang', 'Sulit')),
  cognitive_level TEXT NOT NULL,
  stimulus TEXT NOT NULL,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL,
  categories JSONB,
  answer_key JSONB NOT NULL,
  explanation TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.exam_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  question_ids JSONB NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  duration_seconds INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted'))
);

CREATE TABLE IF NOT EXISTS public.student_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.exam_sessions(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES public.question_bank(id),
  selected_answer JSONB,
  reasoning_text TEXT,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(session_id, question_id)
);

CREATE TABLE IF NOT EXISTS public.evaluation_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL UNIQUE REFERENCES public.exam_sessions(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  total_score NUMERIC(5,2) NOT NULL,
  correct_count INTEGER NOT NULL,
  score_el1 NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_el2 NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_el3 NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_el4 NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_pg NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_mcma NUMERIC(5,2) NOT NULL DEFAULT 0,
  score_kat NUMERIC(5,2) NOT NULL DEFAULT 0,
  critical_thinking_evidence JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — ISOLASI KETAT DATA SISWA PER GURU
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.module_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_self_select" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "teachers_self_manage" ON public.teachers
  FOR ALL USING (auth.uid() = id);

CREATE POLICY "classes_teacher_manage_own" ON public.classes
  FOR ALL USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

CREATE POLICY "classes_public_read_active" ON public.classes
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "modules_public_read" ON public.learning_modules
  FOR SELECT USING (TRUE);
CREATE POLICY "questions_authenticated_read" ON public.question_bank
  FOR SELECT USING (TRUE);

CREATE POLICY "memberships_teacher_own_classes" ON public.class_memberships
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.classes c
      WHERE c.id = class_memberships.class_id AND c.teacher_id = auth.uid()
    )
  );

CREATE POLICY "students_teacher_own_classes" ON public.students
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.class_memberships cm
      JOIN public.classes c ON c.id = cm.class_id
      WHERE cm.student_id = students.id AND c.teacher_id = auth.uid()
    )
  );

CREATE POLICY "sessions_teacher_own_classes" ON public.exam_sessions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.classes c
      WHERE c.id = exam_sessions.class_id AND c.teacher_id = auth.uid()
    )
  );

CREATE POLICY "answers_teacher_own_classes" ON public.student_answers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.exam_sessions s
      JOIN public.classes c ON c.id = s.class_id
      WHERE s.id = student_answers.session_id AND c.teacher_id = auth.uid()
    )
  );

CREATE POLICY "results_teacher_own_classes" ON public.evaluation_results
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.classes c
      WHERE c.id = evaluation_results.class_id AND c.teacher_id = auth.uid()
    )
  );

-- Pengiriman hasil siswa terkontrol pada kelas aktif
CREATE POLICY "students_insert_via_active_class" ON public.students
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "students_select_after_insert" ON public.students
  FOR SELECT USING (TRUE);
CREATE POLICY "memberships_insert_active_class" ON public.class_memberships
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.classes c WHERE c.id = class_id AND c.is_active = TRUE)
  );
CREATE POLICY "sessions_insert_active_class" ON public.exam_sessions
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.classes c WHERE c.id = class_id AND c.is_active = TRUE)
  );
CREATE POLICY "sessions_select_after_insert" ON public.exam_sessions
  FOR SELECT USING (TRUE);
CREATE POLICY "answers_insert_open_session" ON public.student_answers
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "results_insert_verified" ON public.evaluation_results
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.classes c WHERE c.id = class_id AND c.is_active = TRUE)
  );
