import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, KeyRound, Lock, ShieldCheck, UserCheck, X } from 'lucide-react';

interface AccessRequestItem {
  id: string;
  email: string;
  name: string;
  action: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export function CodeAccessGate({ fileName = 'led-cube-8x8x8.ino' }: { fileName?: string }) {
  const [state, setState] = useState<{
    loading: boolean;
    allowed: boolean;
    isAdmin: boolean;
    isPendingAdminCookie: boolean;
    email: string;
    status: string;
    code: string;
    requests: AccessRequestItem[];
  }>({
    loading: true,
    allowed: false,
    isAdmin: false,
    isPendingAdminCookie: false,
    email: '',
    status: 'LOCKED',
    code: '',
    requests: [],
  });

  const [cookKey, setCookKey] = useState('');
  const [reason, setReason] = useState('');
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');

  const loadPermissionState = async () => {
    const res = await fetch('/api/code-access', { credentials: 'include' });
    const data = await res.json();
    setState({
      loading: false,
      allowed: Boolean(data.allowed),
      isAdmin: Boolean(data.isAdmin),
      isPendingAdminCookie: Boolean(data.isPendingAdminCookie),
      email: data.email || '',
      status: data.status || 'LOCKED',
      code: data.allowed ? data.code : data.previewCode,
      requests: data.requests || [],
    });
  };

  useEffect(() => {
    loadPermissionState();
  }, []);

  // Kích hoạt cookie Admin cho tranquanganhnhat612@gmail.com
  const handleActivateAdminCookie = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    const res = await fetch('/api/code-access', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intent: 'activate-admin-cook', cookKey }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || 'Kích hoạt thất bại.');
      return;
    }
    setCookKey('');
    setNotice('Đã kích hoạt cookie Admin. Toàn bộ quyền tải/sao chép và duyệt đã mở.');
    await loadPermissionState();
  };

  // Gửi yêu cầu xin duyệt từ người dùng thường
  const handleRequestAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    const res = await fetch('/api/code-access', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intent: 'request-access', action: 'BOTH', reason }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || 'Không thể gửi yêu cầu.');
      return;
    }
    setNotice('Đã gửi yêu cầu tới Admin (tranquanganhnhat612@gmail.com). Vui lòng chờ duyệt.');
    await loadPermissionState();
  };

  // Admin bấm duyệt hoặc từ chối
  const handleModerate = async (targetEmail: string, decision: 'APPROVED' | 'REJECTED') => {
    const res = await fetch('/api/code-access', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intent: 'moderate', targetEmail, decision }),
    });
    if (res.ok) {
      await loadPermissionState();
    }
  };

  // Sao chép mã (chỉ hoạt động khi allowed === true)
  const handleCopyCode = async () => {
    if (!state.allowed) return;
    await navigator.clipboard.writeText(state.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Tải file mã (chỉ hoạt động khi allowed === true)
  const handleDownloadCode = () => {
    if (!state.allowed) return;
    const blob = new Blob([state.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (state.loading) {
    return <div className="p-4 text-sm text-slate-400">Đang kiểm tra quyền truy cập mã nguồn...</div>;
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          {state.allowed ? (
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
          ) : (
            <Lock className="h-5 w-5 text-amber-400" />
          )}
          <span className="font-semibold">{fileName}</span>
          <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
            {state.isAdmin
              ? 'Admin (Đã xác thực Cookie)'
              : state.allowed
                ? 'Đã được Admin duyệt'
                : 'Chế độ khóa tải & sao chép'}
          </span>
        </div>

        {/* Nút Tải và Sao chép mã */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!state.allowed}
            onClick={handleCopyCode}
            className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Đã sao chép' : 'Sao chép mã'}
          </button>

          <button
            type="button"
            disabled={!state.allowed}
            onClick={handleDownloadCode}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Tải mã nguồn
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-blue-500/40 bg-blue-950/50 px-3 py-2 text-xs text-blue-200">
          {notice}
        </div>
      )}

      {/* Khung kích hoạt cookie Admin nếu đang đăng nhập bằng tranquanganhnhat612@gmail.com */}
      {state.isPendingAdminCookie && !state.isAdmin && (
        <form
          onSubmit={handleActivateAdminCookie}
          className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-950/30 p-3"
        >
          <KeyRound className="h-4 w-4 text-amber-400" />
          <span className="text-xs text-amber-200">
            Xin chào Admin <b>{state.email}</b>, nhập mã khóa để gắn cookie xác thực phiên:
          </span>
          <input
            type="password"
            value={cookKey}
            onChange={(e) => setCookKey(e.target.value)}
            placeholder="Nhập mã khóa (mặc định: cook)"
            className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
            required
          />
          <button
            type="submit"
            className="rounded bg-amber-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            Cấp Cookie Admin
          </button>
        </form>
      )}

      {/* Khung gửi yêu cầu duyệt cho người dùng thường */}
      {!state.allowed && !state.isPendingAdminCookie && (
        <form
          onSubmit={handleRequestAccess}
          className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 p-3"
        >
          <span className="w-full text-xs text-slate-300">
            Chỉ <b>tranquanganhnhat612@gmail.com</b> có cookie Admin mới được tải/sao chép trực tiếp.
            {state.status === 'PENDING'
              ? ' Yêu cầu của bạn đang chờ Admin phê duyệt.'
              : state.status === 'REJECTED'
                ? ' Yêu cầu trước đó đã bị từ chối.'
                : ' Gửi yêu cầu để xin cấp quyền:'}
          </span>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Lý do xin tải/sao chép mã..."
            className="min-w-[240px] flex-1 rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
            required
          />
          <button
            type="submit"
            disabled={state.status === 'PENDING'}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {state.status === 'PENDING' ? 'Đang chờ duyệt...' : 'Xin Admin duyệt'}
          </button>
        </form>
      )}

      {/* Vùng hiển thị mã: Chặn copy/bôi đen nếu chưa được phép */}
      <pre
        onCopy={(e) => {
          if (!state.allowed) {
            e.preventDefault();
            setNotice('Bạn chưa được Admin duyệt quyền sao chép mã.');
          }
        }}
        className={`max-h-80 overflow-auto rounded-lg bg-slate-950 p-4 font-mono text-xs leading-relaxed ${
          !state.allowed ? 'select-none text-slate-400' : 'text-emerald-300'
        }`}
      >
        <code>{state.code}</code>
      </pre>

      {/* Bảng duyệt quyền dành riêng cho Admin */}
      {state.isAdmin && (
        <div className="space-y-2 border-t border-slate-800 pt-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
            <UserCheck className="h-4 w-4 text-emerald-400" />
            Danh sách yêu cầu tải & sao chép mã ({state.requests.length})
          </div>

          {state.requests.length === 0 ? (
            <p className="text-xs text-slate-500">Chưa có thành viên nào gửi yêu cầu.</p>
          ) : (
            <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-slate-950">
              {state.requests.map((req) => (
                <div key={req.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
                  <div>
                    <div className="font-medium text-white">
                      {req.name} <span className="text-slate-400">({req.email})</span>
                    </div>
                    <div className="text-slate-400">Lý do: {req.reason}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 font-medium ${
                        req.status === 'APPROVED'
                          ? 'bg-emerald-950 text-emerald-300'
                          : req.status === 'REJECTED'
                            ? 'bg-rose-950 text-rose-300'
                            : 'bg-amber-950 text-amber-300'
                      }`}
                    >
                      {req.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleModerate(req.email, 'APPROVED')}
                      className="flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-white hover:bg-emerald-500"
                    >
                      <Check className="h-3.5 w-3.5" /> Duyệt
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModerate(req.email, 'REJECTED')}
                      className="flex items-center gap-1 rounded bg-rose-600 px-2.5 py-1 text-white hover:bg-rose-500"
                    >
                      <X className="h-3.5 w-3.5" /> Từ chối
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
            }
