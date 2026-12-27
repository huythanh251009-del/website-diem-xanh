# Điểm Xanh

Website tĩnh, không cần cài đặt hay build.

## Đưa lên Netlify
1. Giải nén file ZIP.
2. Mở https://app.netlify.com/drop và đăng nhập.
3. Kéo cả thư mục vừa giải nén (có index.html ở ngay bên trong) vào trang.
4. Netlify trả về địa chỉ web. Có thể đổi tên trong phần cài đặt site.

## Không hoạt động ở bản này
- Green AI: hỏi đáp, giải bài.
- Trợ lý trong trang: gửi ảnh/tệp, Nhờ AI tìm đề, phân tích ma trận đề, tìm trên web bằng AI.
Lý do: các chức năng này dùng Claude bên trong Claude Artifact, ra ngoài thì không còn.
Muốn bật lại cần một backend (ví dụ Netlify Functions) giữ API key trong biến môi trường.
Không đặt API key vào HTML hoặc JavaScript.

## Vẫn hoạt động
Tính điểm nhanh, học kì và cả năm, xếp loại, điểm cần đạt, hiệu ứng, nút Mở Google.
Phông chữ tải từ Google Fonts; không có mạng thì dùng phông hệ thống.
