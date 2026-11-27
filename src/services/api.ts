const BASE_URL = import.meta.env.VITE_WORKER_API_URL || "http://localhost:8000";

export type Health = { status: string; database: string };

export async function getHealth(): Promise<Health> {
  const res = await fetch(`${BASE_URL}/health`);
  if (!res.ok) throw new Error(`Backend returned ${res.status}`);
  return res.json();
}
