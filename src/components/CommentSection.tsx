"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MessageSquare, Send } from "lucide-react";

interface CommentItem {
  id: number;
  body: string;
  createdAt: string;
  authorName: string;
}

export function CommentSection({ articleId }: { articleId: number }) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/comments?articleId=${articleId}`)
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.comments)) {
          setComments(data.comments);
        }
      })
      .catch(() => {
        if (active) setError("Gagal memuat komentar.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [articleId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (body.trim().length < 2) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal mengirim komentar.");
        return;
      }
      setComments((prev) => [
        {
          id: data.comment.id,
          body: data.comment.body,
          createdAt: data.comment.createdAt,
          authorName: "Anda",
        },
        ...prev,
      ]);
      setBody("");
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className="mt-10 rounded-[14px] border p-5"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-default)",
      }}
    >
      <div className="mb-4 flex items-center gap-2">
        <MessageSquare className="h-5 w-5" style={{ color: "var(--brand-primary)" }} aria-hidden="true" />
        <h2 className="font-display text-lg font-bold">Komentar Pembaca ({comments.length})</h2>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 space-y-3">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder="Tulis komentar Anda (memerlukan login)..."
          aria-label="Tulis komentar"
          className="w-full rounded-[10px] border p-3 text-sm focus:outline-none focus:ring-2"
          style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-subtle)" }}
        />
        {error && (
          <p className="text-xs font-medium" style={{ color: "var(--accent-live)" }}>
            {error}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <Link href="/api/auth/signin" className="text-xs font-medium underline" style={{ color: "var(--text-secondary)" }}>
            Login dengan Google
          </Link>
          <button
            type="submit"
            disabled={submitting || body.trim().length < 2}
            className="inline-flex items-center gap-1.5 rounded-[10px] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitting ? "Mengirim..." : "Kirim Komentar"}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Memuat komentar...
        </p>
      ) : comments.length === 0 ? (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Belum ada komentar. Jadilah yang pertama berkomentar!
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li
              key={c.id}
              className="rounded-[10px] border p-3 text-sm"
              style={{ borderColor: "var(--border-default)" }}
            >
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold">{c.authorName}</span>
                <span style={{ color: "var(--text-muted)" }}>
                  {new Date(c.createdAt).toLocaleDateString("id-ID")}
                </span>
              </div>
              <p style={{ color: "var(--text-secondary)" }}>{c.body}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
