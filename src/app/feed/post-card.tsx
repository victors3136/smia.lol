import { DeletePostForm } from "@/app/feed/delete-post-form";
import { ImageLightbox } from "@/app/feed/image-lightbox";
import type { FeedPost } from "@/lib/posts";

export function PostCard({ post, canDelete = false }: { post: FeedPost; canDelete?: boolean }) {
  const fileUrl = post.attachment_url;

  return (
    <article className="feed-card overflow-hidden rounded-[0.4rem] border p-5 shadow-[0_24px_70px_var(--shadow)] sm:p-7">
      <div className="flex items-start justify-between gap-4">
        {post.title ? <h3 className="min-w-0 flex-1 text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">{post.title}</h3> : <span aria-hidden="true" />}
        {canDelete && <DeletePostForm postId={post.id} />}
      </div>

      {fileUrl && post.file_kind === "image" && (
        <ImageLightbox
          alt={post.file_name ?? post.title ?? "Image shared in a post"}
          src={fileUrl}
        />
      )}

      {post.content && (
        <div className="pt-4">
          <p className="whitespace-pre-wrap text-[15px] leading-7 [overflow-wrap:anywhere]">
            {post.content}
          </p>
        </div>
      )}

      {fileUrl && post.file_kind === "document" && (
        <a
          className="feed-attachment mt-4 flex items-center justify-between gap-4 rounded-2xl border px-4 py-4 transition hover:border-[var(--accent)]"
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
    </article>
  );
}
