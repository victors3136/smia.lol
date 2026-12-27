"use client";

import { useRef, useState } from "react";

export function ImageLightbox({ src, alt }: { src: string; alt: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function openLightbox() {
    setIsOpen(true);
    dialogRef.current?.showModal();
  }

  function closeOnBackdrop(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      dialogRef.current?.close();
    }
  }

  return (
    <>
      <button
        aria-label={`Open full-size image: ${alt}`}
        className="post-image-preview"
        onClick={openLightbox}
        type="button"
      >
        {/* User-uploaded media stays a direct public Storage URL. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={alt} loading="lazy" src={src} />
        <span aria-hidden="true" className="post-image-preview__hint">
          <svg fill="none" viewBox="0 0 24 24">
            <path d="M9 4H4v5m0-5 6 6m5 10h5v-5m0 5-6-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
          </svg>
        </span>
      </button>

      <dialog
        aria-label={alt}
        className="image-lightbox"
        onClick={closeOnBackdrop}
        ref={dialogRef}
      >
        <button
          aria-label="Close full-size image"
          autoFocus
          className="icon-button image-lightbox__close"
          onClick={() => dialogRef.current?.close()}
          type="button"
        >
          <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
            <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
          </svg>
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {isOpen && <img alt={alt} className="image-lightbox__image" src={src} />}
      </dialog>
    </>
  );
}
