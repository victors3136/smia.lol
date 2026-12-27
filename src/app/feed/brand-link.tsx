import Image from "next/image";
import Link from "next/link";

export function BrandLink() {
  return (
    <Link aria-label="Smiamporium home" className="brand-link" href="/" title="Go to the feed">
      <Image alt="Smiamporium" height={64} preload src="/logo.svg" width={142} />
    </Link>
  );
}
