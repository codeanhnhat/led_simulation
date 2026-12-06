import fs from 'node:fs/promises';
import path from 'node:path';
import { createAPIFileRoute } from '@tanstack/react-start/api';
import { auth } from '~/lib/auth/server';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_EMAIL,
  createAccessRequest,
  getUserRequest,
  listAllRequests,
  reviewAccessRequest,
  signAdminCookie,
  verifyAdminCookie,
} from '~/lib/auth/code-permission';

const PROTECTED_CODE_PATH = path.resolve(process.cwd(), 'server/protected/led-cube-8x8x8.ino');

async function readProtectedCode(): Promise<string> {
  try {
    return await fs.readFile(PROTECTED_CODE_PATH, 'utf-8');
  } catch {
    return '// Không tìm thấy file mã nguồn trong server/protected/';
  }
}

export const APIRoute = createAPIFileRoute('/api/code-access')({
  // Kiểm tra trạng thái quyền và lấy mã nguồn nếu hợp lệ
  GET: async ({ request }) => {
    const session = await auth.api.getSession({ headers: request.headers });
    const email = session?.user?.email?.toLowerCase().trim() || '';
    const cookieHeader = request.headers.get('cookie');

    const isVerifiedAdmin = verifyAdminCookie(cookieHeader, email);
    const userReq = email ? getUserRequest(email) : undefined;
    const isApprovedUser = userReq?.status === 'APPROVED';

    const fullCode = await readProtectedCode();
    const previewLines = fullCode.split('\n').slice(0, 12).join('\n');

    if (isVerifiedAdmin || isApprovedUser) {
      return Response.json({
        allowed: true,
        isAdmin: isVerifiedAdmin,
        email,
        status: isVerifiedAdmin ? 'ADMIN_VERIFIED' : 'APPROVED',
        code: fullCode,
        requests: isVerifiedAdmin ? listAllRequests() : [],
      });
    }

    return Response.json({
      allowed: false,
      isAdmin: false,
      isPendingAdminCookie: email === ADMIN_EMAIL,
      email,
      status: userReq?.status || 'LOCKED',
      previewCode: `${previewLines}\n\n// 🔒 [NỘI DUNG BỊ KHÓA] - Cần quyền Admin hoặc được Admin phê duyệt để xem/tải toàn bộ mã.`,
      requests: [],
    });
  },

  // Xử lý: (1) Cấp cookie Admin 'cook', (2) Gửi yêu cầu duyệt, (3) Admin bấm duyệt
  POST: async ({ request }) => {
    const session = await auth.api.getSession({ headers: request.headers });
    const email = session?.user?.email?.toLowerCase().trim() || '';
    const name = session?.user?.name || '';

    if (!email) {
      return Response.json({ error: 'Vui lòng đăng nhập Gmail trước khi thao tác.' }, { status: 401 });
    }

    const body = await request.json();

    // 1. Kích hoạt cookie Admin cho tranquanganhnhat612@gmail.com
    if (body.intent === 'activate-admin-cook') {
      if (email !== ADMIN_EMAIL) {
        return Response.json({ error: 'Email này không nằm trong danh sách Admin.' }, { status: 403 });
      }
      const expectedKey = process.env.ADMIN_COOK_KEY || 'cook';
      if (String(body.cookKey || '').trim() !== expectedKey) {
        return Response.json({ error: 'Sai mã khóa kích hoạt cookie Admin.' }, { status: 403 });
      }

      const cookieValue = signAdminCookie(email);
      return new Response(JSON.stringify({ ok: true, message: 'Đã cấp cookie quyền Admin thành công.' }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Set-Cookie': `${ADMIN_COOKIE_NAME}=${cookieValue}; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800`,
        },
      });
    }

    // 2. Người dùng thường gửi yêu cầu xin tải / sao chép mã
    if (body.intent === 'request-access') {
      const created = createAccessRequest(
        email,
        name,
        body.action || 'BOTH',
        body.reason || ''
      );
      return Response.json({ ok: true, request: created });
    }

    // 3. Admin (tranquanganhnhat612@gmail.com + cookie hợp lệ) duyệt hoặc từ chối
    if (body.intent === 'moderate') {
      const cookieHeader = request.headers.get('cookie');
      if (!verifyAdminCookie(cookieHeader, email)) {
        return Response.json({ error: 'Thiếu cookie xác thực Admin hợp lệ.' }, { status: 403 });
      }
      const updated = reviewAccessRequest(body.targetEmail, body.decision, email);
      if (!updated) {
        return Response.json({ error: 'Không tìm thấy yêu cầu cần duyệt.' }, { status: 404 });
      }
      return Response.json({ ok: true, request: updated, requests: listAllRequests() });
    }

    return Response.json({ error: 'Yêu cầu không hợp lệ.' }, { status: 400 });
  },
});

