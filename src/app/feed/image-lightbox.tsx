"use client";

import { useRef, useState } from "react";
import { ButtonIcon } from "@/lib/button-icon";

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
          <ButtonIcon className="post-image-preview__hint-icon" name="expand" />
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
          <ButtonIcon className="icon-button__icon" name="close" />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {isOpen && <img alt={alt} className="image-lightbox__image" src={src} />}
      </dialog>
    </>
  );
}
