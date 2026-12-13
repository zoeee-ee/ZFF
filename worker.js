// 网页由 public/ 目录直接提供，这里只处理 /api/progress
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/progress') {
      return new Response('Not Found', { status: 404 });
    }

    const userId = url.searchParams.get('userId');
    if (!userId) return json({ error: '缺少 userId' }, 400);
    const key = `vocab_progress_${userId}`;

    try {
      if (request.method === 'GET') {
        // 没有记录时返回 null，避免空数据覆盖本地进度
        return json((await env.MY_KV.get(key, 'json')) ?? null);
      }
      if (request.method === 'POST') {
        const body = await request.json();
        if (!body || !body.state) return json({ error: '数据格式不对' }, 400);
        await env.MY_KV.put(key, JSON.stringify(body));
        return json({ success: true });
      }
      return json({ error: 'Method Not Allowed' }, 405);
    } catch (err) {
      return json({ error: err.message }, 500);
    }
  },
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
