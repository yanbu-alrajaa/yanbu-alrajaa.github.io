// Sends a phone notification to the other members of a project.
// The caller must be a member of the project; the push keys never leave here.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  const url = Deno.env.get('SUPABASE_URL')!;
  const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const pub = Deno.env.get('VAPID_PUBLIC') || '';
  const priv = Deno.env.get('VAPID_PRIVATE') || '';
  if (!pub || !priv) return json({ error: 'push keys missing' }, 500);

  // The VAPID subject must be a real contact: Apple's push service rejects
  // a made-up mailto domain.
  webpush.setVapidDetails('https://yanbu-alrajaa.github.io/notehub/', pub, priv);

  try {
    const caller = createClient(url, anon, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } });
    const { data: who, error: whoErr } = await caller.auth.getUser();
    if (whoErr || !who?.user) return json({ error: 'يجب تسجيل الدخول' }, 401);

    const body = await req.json().catch(() => ({}));
    const projectId = String(body.project_id || '');
    if (!/^[0-9a-f-]{36}$/i.test(projectId)) return json({ error: 'project_id مطلوب' }, 400);

    const admin = createClient(url, service, { auth: { persistSession: false } });

    const { data: mine } = await admin
      .from('project_members').select('user_id')
      .eq('project_id', projectId).eq('user_id', who.user.id).maybeSingle();
    if (!mine) return json({ error: 'لست عضواً في هذا المشروع' }, 403);

    const { data: members } = await admin.from('project_members').select('user_id').eq('project_id', projectId);
    const ids = (members || []).map((m) => m.user_id).filter((id) => id !== who.user.id);
    if (!ids.length) return json({ sent: 0, subs: 0 });

    const { data: subs } = await admin
      .from('push_subscriptions').select('id, endpoint, keys').in('user_id', ids);
    if (!subs || !subs.length) return json({ sent: 0, subs: 0 });

    const payload = JSON.stringify({
      title: String(body.title || 'NoteHub').slice(0, 80),
      body: String(body.body || '').slice(0, 160),
      url: String(body.url || './')
    });

    let sent = 0;
    const dead: string[] = [];
    const failed: { code?: number; msg?: string }[] = [];
    for (const s of subs) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys as Record<string, string> }, payload);
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number })?.statusCode;
        if (code === 404 || code === 410) dead.push(s.id);
        else failed.push({ code, msg: String((e as Error)?.message || e).slice(0, 200) });
      }
    }
    if (dead.length) await admin.from('push_subscriptions').delete().in('id', dead);
    return json({ sent, subs: subs.length, cleaned: dead.length, failed });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
