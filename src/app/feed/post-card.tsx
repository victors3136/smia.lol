import type { FeedPost } from "@/lib/posts";
import { DeletePostForm } from "@/app/feed/delete-post-form";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function PostCard({ post, canDelete = false }: { post: FeedPost; canDelete?: boolean }) {
  const fileUrl = post.attachment_url;

  return (
    <article className="overflow-hidden rounded-3xl border border-[var(--border)] bg-white shadow-sm">
      {fileUrl && post.file_kind === "image" && (
        // Uploaded public images intentionally use a plain img URL from the configured public bucket.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={post.file_name ?? post.title ?? "Image shared in a post"}
          className="max-h-[36rem] w-full bg-[#f0f1ed] object-cover"
          loading="lazy"
          src={fileUrl}
        />
      )}

      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-[#eaf0eb] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
            {post.file_kind === "image" ? "Photo & note" : post.file_kind === "document" ? "Document & note" : "Note"}
          </span>
          <div className="flex items-center gap-3">
            <time className="text-xs text-[var(--muted)]" dateTime={post.created_at}>
              {formatDate(post.created_at)}
            </time>
            {canDelete && <DeletePostForm postId={post.id} />}
          </div>
        </div>

        {post.title && <h3 className="mt-5 text-2xl font-semibold tracking-tight">{post.title}</h3>}
        {post.content && (
          <p className={`${post.title ? "mt-3" : "mt-5"} whitespace-pre-wrap text-[15px] leading-7 text-[#454b45]`}>
            {post.content}
          </p>
        )}

        {fileUrl && post.file_kind === "document" && (
          <a
            className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-4 transition hover:border-[var(--accent)]"
            href={fileUrl}
            rel="noreferrer"
            target="_blank"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{post.file_name ?? "Download document"}</span>
              <span className="mt-1 block text-xs text-[var(--muted)]">Text document · opens in a new tab</span>
            </span>
            <span aria-hidden="true" className="shrink-0 text-lg text-[var(--accent)]">↗</span>
          </a>
        )}
      </div>
    </article>
  );
}
