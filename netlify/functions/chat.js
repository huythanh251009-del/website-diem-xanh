
const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("Chưa cấu hình GEMINI_API_KEY trên Netlify");
    }

    const { message, history = [], documentText = "" } =
      JSON.parse(event.body || "{}");

    if (!message || typeof message !== "string") {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ error: "Bạn chưa nhập câu hỏi." })
      };
    }

    const prompt = `
Bạn là Điểm Xanh AI, một gia sư học tập thân thiện.
Nhiệm vụ:
- Giải thích kiến thức rõ ràng, chính xác.
- Giải bài tập từng bước.
- Hỗ trợ Toán, Văn, Anh, Lý, Hóa và các môn học.
- Phân tích điểm số và lập kế hoạch học tập.
- Nếu có tài liệu, ưu tiên trả lời dựa trên tài liệu.
- Không bịa thông tin khi không biết câu trả lời.

Tài liệu người học cung cấp:
${String(documentText).slice(0, 30000)}

Lịch sử trò chuyện:
${JSON.stringify(history).slice(-12000)}

Câu hỏi:
${message}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
        encodeURIComponent(apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 4096
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return {
        statusCode: 502,
        headers: corsHeaders,
        body: JSON.stringify({
          error: "Gemini chưa thể trả lời. Hãy kiểm tra API Key và cấu hình."
        })
      };
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "AI chưa tạo được câu trả lời.";

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ answer })
    };

  } catch (error) {
    console.error(error);

    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Có lỗi khi xử lý yêu cầu AI." })
    };
  }
};
