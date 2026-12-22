import { supabase } from '@/lib/supabase';
import type { EnrollmentStatus, EnrollmentWithDetails } from '@/lib/types';

function throwIfError(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

interface RawEnrollmentRow {
  id: string;
  student_id: string;
  course_id: string;
  join_date: string;
  status: EnrollmentStatus;
  created_at: string;
  profiles: { full_name: string | null; email: string | null } | null;
  courses: { title: string } | null;
}

export async function fetchEnrollments(): Promise<EnrollmentWithDetails[]> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('enrollments')
    .select(
      'id, student_id, course_id, join_date, status, created_at, profiles(full_name, email), courses(title)',
    )
    .order('created_at', { ascending: false });

  throwIfError(error);

  return (data ?? []).map((row) => {
    const r = row as unknown as RawEnrollmentRow;
    return {
      id: r.id,
      student_id: r.student_id,
      course_id: r.course_id,
      join_date: r.join_date,
      status: r.status,
      created_at: r.created_at,
      student_name: r.profiles?.full_name ?? null,
      student_email: r.profiles?.email ?? null,
      course_title: r.courses?.title ?? null,
    };
  });
}

export interface CreateEnrollmentInput {
  student_id: string;
  course_id: string;
  join_date: string;
  status: EnrollmentStatus;
}

export async function createEnrollment(
  input: CreateEnrollmentInput,
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase.from('enrollments').insert(input);
  if (error) {
    if (error.code === '23505') {
      throw new Error('This student is already enrolled in this course.');
    }
    throw new Error(error.message);
  }
}

export async function updateEnrollment(
  id: string,
  input: Pick<CreateEnrollmentInput, 'join_date' | 'status'>,
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase
    .from('enrollments')
    .update(input)
    .eq('id', id);
  throwIfError(error);
}

export async function deleteEnrollment(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { error } = await supabase
    .from('enrollments')
    .delete()
    .eq('id', id);
  throwIfError(error);
}

export interface CreateStudentPayload {
  full_name: string;
  email: string;
  password: string;
}

export async function createStudentAccount(
  payload: CreateStudentPayload,
): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error('Your session has expired. Please sign in again.');

  const functionUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-student`;
  let response: Response;
  try {
    response = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      'Could not reach the student creation service. Check your internet connection and try again.',
    );
  }

  const body: unknown = await response.json().catch(() => null);
  const message =
    body && typeof body === 'object' && 'error' in body
      ? String((body as { error: unknown }).error)
      : null;

  if (!response.ok) {
    throw new Error(message || `Could not create the student account (status ${response.status}).`);
  }
  if (
    !body ||
    typeof body !== 'object' ||
    !('user_id' in body) ||
    typeof (body as { user_id: unknown }).user_id !== 'string'
  ) {
    throw new Error('Unexpected response while creating the student account.');
  }
  return (body as { user_id: string }).user_id;
}
