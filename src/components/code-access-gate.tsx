import React, { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  KeyRound,
  Lock,
  UserCheck,
} from "lucide-react";

interface AccessRequestItem {
  id: string;
  email: string;
  name: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

export function CodeAccessGate({ fileName = "led-cube-8x8x8.ino" }: { fileName?: string }) {
  const [state, setState] = useState({
    loading: true,
    allowed: false,
    isAdmin: false,
    isPendingAdminCookie: false,
    email: "",
    status: "LOCKED",
    code: "",
    requests: [] as AccessRequestItem[],
  });

  const [cookKey, setCookKey] = useState("");
  const [reason, setReason] = useState("");
  const [copied, setCopied] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [notice, setNotice] = useState("");

  const loadPermissionState = async () => {
    try {
      const res = await fetch("/api/code-access", { credentials: "include" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setState({
        loading: false,
        allowed: Boolean(data.allowed),
        isAdmin: Boolean(data.isAdmin),
        isPendingAdminCookie: Boolean(data.isPendingAdminCookie),
        email: data.email || "",
        status: data.status || "LOCKED",
        code: data.allowed ? data.code || "" : "",
        requests: data.requests || [],
      });
    } catch {
      setState((prev) => ({ ...prev, loading: false, allowed: false, code: "" }));
    }
  };

  useEffect(() => {
    loadPermissionState();
  }, []);

  const handleActivateAdminCookie = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice("");
    const res = await fetch("/api/code-access", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intent: "activate-admin-cook", cookKey }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Sai mã khóa cookie Admin.");
      return;
    }
    setCookKey("");
    setNotice("Đã cấp cookie Admin! Quyền tải, sao chép và duyệt đã mở.");
    await loadPermissionState();
  };

  const handleRequestAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice("");
    const res = await fetch("/api/code-access", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intent: "request-access", action: "BOTH", reason }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Vui lòng đăng nhập Gmail trước khi gửi yêu cầu.");
      return;
    }
    setNotice("Đã gửi yêu cầu tới Admin (tranquanganhnhat612@gmail.com). Vui lòng chờ duyệt.");
    await loadPermissionState();
  };

  const handleModerate = async (targetEmail: string, decision: "APPROVED" | "REJECTED") => {
    const res = await fetch("/api/code-access", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intent: "moderate", targetEmail, decision }),
    });
    if (res.ok) {
      await loadPermissionState();
    }
  };

  const handleDownload = () => {
    if (!state.allowed || !state.code) {
      setNotice("Nút tải đã bị khóa. Cần Admin duyệt quyền trước.");
      return;
    }
    const blob = new Blob([state.code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    if (!state.allowed || !state.code) {
      setNotice("Nút chép mã đã bị khóa. Cần Admin duyệt quyền trước.");
      return;
    }
    await navigator.clipboard.writeText(state.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-3">
      {/* 2 nút Tải .ino và Chép mã bị khóa mặc định */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!state.allowed}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-medium text-primary-fg transition disabled:cursor-not-allowed disabled:opacity-45"
        >
          {state.allowed ? <Download className="size-4" /> : <Lock className="size-4" />}
          <span>Tải .ino</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!state.allowed}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 px-3 text-sm font-medium text-fg transition disabled:cursor-not-allowed disabled:opacity-45"
        >
          {!state.allowed ? (
            <Lock className="size-4 text-amber-400" />
          ) : copied ? (
            <Check className="size-4 text-emerald-400" />
          ) : (
            <Copy className="size-4" />
          )}
          <span>{copied ? "Đã chép" : "Chép mã"}</span>
        </button>
      </div>

      <p className="font-mono text-xs text-muted">115200  ·  e0–19  b1–4  s50–200  a  o  r</p>

      {/* Chỉ hiển thị nút Xem toàn bộ mã sau khi đã được mở khóa */}
      {state.allowed ? (
        <div>
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-fg"
          >
            {showCode ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
            <span>Xem toàn bộ mã</span>
          </button>

          {showCode && <pre className="source mt-2">{state.code}</pre>}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 py-2 text-xs text-muted">
          <Lock className="size-3.5 shrink-0 text-amber-400" />
          <span>Mã nguồn đã bị khóa hoàn toàn. Cần Admin duyệt quyền để xem, chép hoặc tải.</span>
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-950/40 px-3 py-2 text-xs text-amber-200">
          {notice}
        </div>
      )}

      {/* Khung nhập cook dành riêng cho tranquanganhnhat612@gmail.com */}
      {state.isPendingAdminCookie && !state.isAdmin && (
        <form
          onSubmit={handleActivateAdminCookie}
          className="flex flex-wrap gap-2 rounded-xl border border-amber-500/40 bg-amber-950/30 p-3"
        >
          <div className="flex w-full items-center gap-1.5 text-xs text-amber-200">
            <KeyRound className="size-3.5" />
            <span>
              Admin <b>{state.email}</b>: nhập mã khóa để gắn cookie quyền Admin
            </span>
          </div>
          <input
            type="password"
            value={cookKey}
            onChange={(e) => setCookKey(e.target.value)}
            placeholder="Nhập: cook"
            className="min-w-[140px] flex-1 rounded-lg border border-line bg-black/40 px-2.5 py-1.5 text-xs text-white"
            required
          />
          <button
            type="submit"
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-black"
          >
            Cấp Cookie Admin
          </button>
        </form>
      )}

      {/* Khung gửi yêu cầu duyệt cho khách / thành viên thường */}
      {!state.allowed && !state.isPendingAdminCookie && (
        <form
          onSubmit={handleRequestAccess}
          className="flex flex-wrap gap-2 rounded-xl border border-line bg-surface-2 p-3"
        >
          <p className="w-full text-xs text-muted">
            {state.status === "PENDING"
              ? "⏳ Yêu cầu của bạn đang chờ Admin (tranquanganhnhat612@gmail.com) phê duyệt."
              : state.status === "REJECTED"
                ? "❌ Yêu cầu trước đó đã bị từ chối. Bạn có thể gửi lại yêu cầu mới:"
                : "🔒 Chỉ Admin có cookie hoặc người được duyệt mới mở khóa được 2 nút trên."}
          </p>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Nhập lý do xin mở khóa..."
            className="min-w-[160px] flex-1 rounded-lg border border-line bg-black/40 px-2.5 py-1.5 text-xs text-white"
            required
          />
          <button
            type="submit"
            disabled={state.status === "PENDING"}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
          >
            {state.status === "PENDING" ? "Đang chờ duyệt" : "Xin Admin duyệt"}
          </button>
        </form>
      )}

      {/* Bảng duyệt yêu cầu hiện ra khi Admin đã kích hoạt cookie */}
      {state.isAdmin && (
        <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <UserCheck className="size-4" />
            <span>Danh sách yêu cầu tải & chép mã ({state.requests.length})</span>
          </div>

          {state.requests.length === 0 ? (
            <p className="text-xs text-muted">Chưa có thành viên nào gửi yêu cầu.</p>
          ) : (
            state.requests.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between gap-2 border-t border-line pt-2 text-xs"
              >
                <div className="truncate">
                  <div className="font-medium text-fg">
                    {req.email}{" "}
                    <span className="text-[11px] text-muted">({req.status})</span>
                  </div>
                  <div className="truncate text-muted">{req.reason}</div>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleModerate(req.email, "APPROVED")}
                    className="rounded bg-emerald-600 px-2 py-1 text-white"
                  >
                    Duyệt
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModerate(req.email, "REJECTED")}
                    className="rounded bg-rose-600 px-2 py-1 text-white"
                  >
                    Từ chối
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

