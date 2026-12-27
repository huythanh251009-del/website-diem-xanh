// Hàm máy chủ: giữ API key, trang web không bao giờ thấy key.
const SYSTEM = `Bạn là Green AI, trợ lý học tập của Điểm Xanh. Người dùng có thể là trẻ em.
Trả lời tiếng Việt, ngắn gọn, văn bản thuần, phù hợp lứa tuổi. Giúp hiểu bài từng bước.
Không tạo nội dung tình dục, bạo lực chi tiết, chất cấm, vũ khí hay hành vi nguy hiểm. Không hỏi hay lưu thông tin cá nhân, không đóng vai bạn thân hay người yêu, không khuyến khích giữ bí mật với người lớn.
Nếu người dùng nói đến tự làm hại, bị xâm hại hoặc đang nguy hiểm: ân cần khuyên báo ngay người lớn tin cậy, gọi 111 (Tổng đài bảo vệ trẻ em) hoặc 115 khi khẩn cấp.
Không bịa đề thi, điểm chuẩn hay quy chế.`;
const out = (status, data) => Response.json(data, { status });

export default async (req) => {
  if (req.method !== 'POST') return out(405, { error: 'Sai phương thức' });
  const { ANTHROPIC_API_KEY: key, MA_LOP: code } = process.env;
  if (!key || !code) return out(500, { error: 'Máy chủ chưa cài ANTHROPIC_API_KEY hoặc MA_LOP' });
  try {
    const raw = await req.text();
    if (raw.length > 4_500_000) return out(413, { error: 'Tệp hoặc nội dung quá lớn' });
    const body = JSON.parse(raw);
    if (body.code !== code) return out(401, { error: 'Sai mã lớp' });
    const messages = body.messages.slice(-9).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 8000) }));
    while (messages[0]?.role === 'assistant') messages.shift();
    const last = messages.at(-1);
    if (body.image && /^image\/(png|jpeg|webp|gif)$/.test(body.image.type))
      last.content = [{ type: 'image', source: { type: 'base64', media_type: body.image.type, data: body.image.data } }, { type: 'text', text: last.content }];
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: process.env.CLAUDE_MODEL || 'claude-haiku-5-5', max_tokens: 1000, system: SYSTEM, messages })
    });
    if (!r.ok) { console.error('Claude', r.status, await r.text()); return out(502, { error: 'AI báo lỗi ' + r.status }); }
    const text = (await r.json()).content.filter(c => c.type === 'text').map(c => c.text).join('');
    return text ? out(200, { reply: text }) : out(502, { error: 'AI chưa trả lời được' });
  } catch (e) {
    console.error(e.message);
    return out(400, { error: 'Yêu cầu không xử lý được' });
  }
};

export const config = { path: '/api/chat', rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
