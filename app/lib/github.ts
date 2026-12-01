const API = 'https://api.github.com';

export async function commitFile(path: string, content: string, message: string) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { ok: false, error: 'GITHUB_TOKEN belum diisi di Vercel' };

  const repo = process.env.GITHUB_REPO ?? 'masbin5/diah-mart';
  const branch = process.env.GITHUB_BRANCH ?? 'main';
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const url = `${API}/repos/${repo}/contents/${path}`;

  let sha: string | undefined;
  const cur = await fetch(`${url}?ref=${branch}`, { headers, cache: 'no-store' });
  if (cur.ok) {
    const j = await cur.json();
    sha = j.sha;
    const old = Buffer.from(String(j.content ?? ''), 'base64').toString('utf8');
    if (old === content) return { ok: true, unchanged: true };
  } else if (cur.status !== 404) {
    return { ok: false, error: `GitHub membaca file gagal (${cur.status})` };
  }

  const put = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message,
      content: Buffer.from(content, 'utf8').toString('base64'),
      sha,
      branch,
    }),
  });
  return put.ok ? { ok: true } : { ok: false, error: `GitHub menulis file gagal (${put.status})` };
}