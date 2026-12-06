import { createFileRoute } from '@tanstack/react-router';
import PROTECTED_CODE from '../../../server/protected/led-cube-8x8x8.ino?raw';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_EMAIL,
  createAccessRequest,
  getUserRequest,
  listAllRequests,
  reviewAccessRequest,
  signAdminCookie,
  verifyAdminCookie,
} from '@/lib/auth/code-permission';

// Lấy email người dùng đang đăng nhập thông qua API auth sẵn có của web
async function getSessionUser(request: Request): Promise<{ email: string; name: string }> {
  try {
    const sessionUrl = new URL('/api/auth/get-session', request.url);
    const res = await fetch(sessionUrl, {
      headers: {
        cookie: request.headers.get('cookie') || '',
      },
    });
    if (!res.ok) return { email: '', name: '' };
    const data = await res.json();
    return {
      email: String(data?.user?.email || '').toLowerCase().trim(),
      name: String(data?.user?.name || ''),
    };
  } catch {
    return { email: '', name: '' };
  }
}

export const Route = createFileRoute('/api/code-access')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { email } = await getSessionUser(request);
        const cookieHeader = request.headers.get('cookie');

        const isVerifiedAdmin = verifyAdminCookie(cookieHeader, email);
        const userReq = email ? getUserRequest(email) : undefined;
        const isApprovedUser = userReq?.status === 'APPROVED';

        if (isVerifiedAdmin || isApprovedUser) {
          return Response.json({
            allowed: true,
            isAdmin: isVerifiedAdmin,
            email,
            status: isVerifiedAdmin ? 'ADMIN_VERIFIED' : 'APPROVED',
            code: PROTECTED_CODE,
            requests: isVerifiedAdmin ? listAllRequests() : [],
          });
        }

        return Response.json({
          allowed: false,
          isAdmin: false,
          isPendingAdminCookie: email === ADMIN_EMAIL,
          email,
          status: userReq?.status || 'LOCKED',
          code: '',
          requests: [],
        });
      },

      POST: async ({ request }) => {
        const { email, name } = await getSessionUser(request);

        if (!email) {
          return Response.json(
            { error: 'Vui lòng đăng nhập Gmail trước khi thao tác.' },
            { status: 401 }
          );
        }

        const body = await request.json();

        // 1. Cấp cookie Admin cho tranquanganhnhat612@gmail.com
        if (body.intent === 'activate-admin-cook') {
          if (email !== ADMIN_EMAIL) {
            return Response.json(
              { error: 'Email này không nằm trong danh sách Admin.' },
              { status: 403 }
            );
          }
          const expectedKey = process.env.ADMIN_COOK_KEY || 'cook';
          if (String(body.cookKey || '').trim() !== expectedKey) {
            return Response.json(
              { error: 'Sai mã khóa kích hoạt cookie Admin.' },
              { status: 403 }
            );
          }

          const cookieValue = signAdminCookie(email);
          return new Response(
            JSON.stringify({ ok: true, message: 'Đã cấp cookie quyền Admin thành công.' }),
            {
              status: 200,
              headers: {
                'Content-Type': 'application/json',
                'Set-Cookie': `${ADMIN_COOKIE_NAME}=${cookieValue}; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800`,
              },
            }
          );
        }

        // 2. Người dùng thường gửi yêu cầu xin duyệt
        if (body.intent === 'request-access') {
          const created = createAccessRequest(
            email,
            name,
            body.action || 'BOTH',
            body.reason || ''
          );
          return Response.json({ ok: true, request: created });
        }

        // 3. Admin duyệt hoặc từ chối
        if (body.intent === 'moderate') {
          const cookieHeader = request.headers.get('cookie');
          if (!verifyAdminCookie(cookieHeader, email)) {
            return Response.json(
              { error: 'Thiếu cookie xác thực Admin hợp lệ.' },
              { status: 403 }
            );
          }
          const updated = reviewAccessRequest(body.targetEmail, body.decision, email);
          if (!updated) {
            return Response.json(
              { error: 'Không tìm thấy yêu cầu cần duyệt.' },
              { status: 404 }
            );
          }
          return Response.json({ ok: true, request: updated, requests: listAllRequests() });
        }

        return Response.json({ error: 'Yêu cầu không hợp lệ.' }, { status: 400 });
      },
    },
  },
});
