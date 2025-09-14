-- Create work_reports table for tracking daily work activities
CREATE TABLE IF NOT EXISTS public.work_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL,
  proyek TEXT NOT NULL CHECK (proyek IN ('Aqshamart', 'AFC')),
  status TEXT NOT NULL CHECK (status IN ('Selesai', 'Progress', 'Pending')),
  kategori TEXT NOT NULL CHECK (kategori IN ('Development', 'Meeting', 'Testing', 'Documentation')),
  deskripsi TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.work_reports ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for work_reports
CREATE POLICY "Users can view their own work reports" 
  ON public.work_reports FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own work reports" 
  ON public.work_reports FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own work reports" 
  ON public.work_reports FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own work reports" 
  ON public.work_reports FOR DELETE 
  USING (auth.uid() = user_id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_work_reports_user_id ON public.work_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_work_reports_tanggal ON public.work_reports(tanggal);
CREATE INDEX IF NOT EXISTS idx_work_reports_proyek ON public.work_reports(proyek);
CREATE INDEX IF NOT EXISTS idx_work_reports_status ON public.work_reports(status);
