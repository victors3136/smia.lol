"use client";

import Image from "next/image";
import { type KeyboardEvent, type MouseEvent, useId, useRef } from "react";
import { ButtonIcon } from "@/lib/button-icon";

type InfoRow = {
  label: string;
  value: string;
};

type InfoContactSectionProps = {
  rows: InfoRow[];
  imageSrc: string;
  imageAlt: string;
  title?: string;
};

export function InfoContactSection({
  rows,
  imageSrc,
  imageAlt,
  title = "Contact",
}: InfoContactSectionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const titleId = useId();
  const dialogId = useId();

  function openDialog() {
    if (photoRef.current) photoRef.current.loading = "eager";
    dialogRef.current?.showModal();
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      dialogRef.current?.close();
    }
  }

  function closeOnEscape(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      dialogRef.current?.close();
    }
  }

  return (
    <>
      <button
        aria-label={`Open ${title.toLowerCase()}`}
        aria-controls={dialogId}
        aria-haspopup="dialog"
        className="icon-button info-contact-trigger"
        onClick={openDialog}
        title={title}
        type="button"
      >
        <span aria-hidden="true">i</span>
      </button>
      <dialog
        id={dialogId}
        aria-labelledby={titleId}
        className="info-contact-dialog pixel-border"
        onClick={closeOnBackdrop}
        onKeyDown={closeOnEscape}
        ref={dialogRef}
      >
        <div className="info-contact-dialog__header">
          <h2 className="info-contact-dialog__title" id={titleId}>{title}</h2>
          <button
            aria-label="Close contact information"
            autoFocus
            className="icon-button info-contact-dialog__close"
            onClick={() => dialogRef.current?.close()}
            title="Close"
            type="button"
          >
            <ButtonIcon className="icon-button__icon" name="close" />
          </button>
        </div>
        <div className="info-contact__content">
          <div className="info-contact__table-wrap">
            <table className="info-contact__table">
              <caption className="sr-only">Contact information</caption>
              <tbody>
                {rows.map(({ label, value }) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="info-contact__photo-frame">
            <Image
              alt={imageAlt}
              className="info-contact__photo"
              height={1204}
              ref={photoRef}
              sizes="324px"
              src={imageSrc}
              width={1148}
            />
          </div>
        </div>
      </dialog>
    </>
  );
}
