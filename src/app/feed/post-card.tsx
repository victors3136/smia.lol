import { DeletePostForm } from "@/app/feed/delete-post-form";
import type { FeedPost } from "@/lib/posts";

export function PostCard({ post, canDelete = false }: { post: FeedPost; canDelete?: boolean }) {
  const fileUrl = post.attachment_url;

  return (
    <article className="feed-card overflow-hidden rounded-[1.65rem] border shadow-[0_24px_70px_var(--shadow)] backdrop-blur-md">
      {fileUrl && post.file_kind === "image" && (
        // Uploaded public images intentionally use a plain img URL from the configured public bucket.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={post.file_name ?? post.title ?? "Image shared in a post"}
          className="max-h-[36rem] w-full bg-[var(--surface)] object-cover"
          loading="lazy"
          src={fileUrl}
        />
      )}

      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {canDelete && <DeletePostForm postId={post.id} />}
        </div>

        {post.title && <h3 className="mt-5 text-2xl font-semibold tracking-tight">{post.title}</h3>}
        {post.content && (
          <p className={`${post.title ? "mt-3" : "mt-5"} whitespace-pre-wrap text-[15px] leading-7`}>
            {post.content}
          </p>
        )}

        {fileUrl && post.file_kind === "document" && (
          <a
            className="feed-attachment mt-5 flex items-center justify-between gap-4 rounded-2xl border px-4 py-4 transition hover:border-[var(--accent)]"
            href={fileUrl}
            rel="noreferrer"
            target="_blank"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{post.file_name ?? "Download document"}</span>
            </span>
            <span aria-hidden="true" className="shrink-0 text-lg text-[var(--accent)]">↗</span>
          </a>
        )}
      </div>
    </article>
  );
}
