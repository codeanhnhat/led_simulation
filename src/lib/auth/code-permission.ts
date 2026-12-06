import crypto from 'node:crypto';

export const ADMIN_EMAIL = 'tranquanganhnhat612@gmail.com';
export const ADMIN_COOKIE_NAME = 'ew_admin_cook';

export type AccessStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface CodeAccessRequest {
  id: string;
  email: string;
  name: string;
  action: 'DOWNLOAD' | 'COPY' | 'BOTH';
  reason: string;
  status: AccessStatus;
  createdAt: string;
  reviewedBy?: string;
}

// Bộ nhớ lưu danh sách yêu cầu (có thể nối vào src/lib/db.ts để lưu vĩnh viễn)
const accessRequests = new Map<string, CodeAccessRequest>();

// Tạo chữ ký cookie gắn chặt với email tranquanganhnhat612@gmail.com
export function signAdminCookie(email: string): string {
  const secret = process.env.ADMIN_COOK_SECRET || 'cook-admin-secret-2026';
  const payload = `${email.toLowerCase().trim()}:admin_verified`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${Buffer.from(payload).toString('base64url')}.${sig}`;
}

// Kiểm tra cookie có hợp lệ và thuộc đúng tranquanganhnhat612@gmail.com hay không
export function verifyAdminCookie(cookieHeader: string | null, userEmail?: string | null): boolean {
  if (!cookieHeader || !userEmail) return false;
  const normalizedEmail = userEmail.toLowerCase().trim();
  if (normalizedEmail !== ADMIN_EMAIL) return false;

  const cookies = Object.fromEntries(
    cookieHeader.split(';').map((part) => {
      const [k, ...v] = part.trim().split('=');
      return [k, v.join('=')];
    })
  );

  const token = cookies[ADMIN_COOKIE_NAME];
  if (!token) return false;

  const expected = signAdminCookie(normalizedEmail);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function getUserRequest(email: string): CodeAccessRequest | undefined {
  return accessRequests.get(email.toLowerCase().trim());
}

export function listAllRequests(): CodeAccessRequest[] {
  return Array.from(accessRequests.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export function createAccessRequest(
  email: string,
  name: string,
  action: 'DOWNLOAD' | 'COPY' | 'BOTH',
  reason: string
): CodeAccessRequest {
  const normalized = email.toLowerCase().trim();
  const existing = accessRequests.get(normalized);
  if (existing && existing.status === 'APPROVED') return existing;

  const req: CodeAccessRequest = {
    id: crypto.randomUUID(),
    email: normalized,
    name: name || normalized.split('@')[0],
    action,
    reason: reason.trim() || 'Xin quyền tham khảo và chạy thử mã nguồn.',
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
  accessRequests.set(normalized, req);
  return req;
}

export function reviewAccessRequest(
  targetEmail: string,
  decision: 'APPROVED' | 'REJECTED',
  adminEmail: string
): CodeAccessRequest | null {
  const normalized = targetEmail.toLowerCase().trim();
  const item = accessRequests.get(normalized);
  if (!item) return null;

  item.status = decision;
  item.reviewedBy = adminEmail;
  accessRequests.set(normalized, item);
  return item;
}
