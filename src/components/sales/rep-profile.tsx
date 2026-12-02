import Image from "next/image";
import { Download, Mail, MessageCircle, Phone } from "lucide-react";
import type { SalesRep } from "@/content/sales-reps";
import { company } from "@/content/company";
import { repPhotoUrl } from "@/lib/sales";

function telHref(phone: string) {
  return `tel:${phone.replace(/[^+0-9]/g, "")}`;
}

function viberHref(phone: string) {
  return `viber://chat?number=${encodeURIComponent(phone.replace(/[^+0-9]/g, ""))}`;
}

const action =
  "flex min-h-12 flex-1 basis-[calc(50%-0.5rem)] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[0.9375rem] font-semibold transition-colors duration-200 motion-reduce:transition-none";

export function RepAvatar({ rep, size = 96 }: { rep: SalesRep; size?: number }) {
  const photo = repPhotoUrl(rep);
  if (photo) {
    return (
      <Image
        src={photo}
        // Uploaded photos are already resized to 400×400 and carry a version in their address.
        unoptimized={photo.startsWith("/sales-photo/")}
        alt=""
        width={size}
        height={size}
        priority
        className="shrink-0 rounded-full border-2 border-white/80 object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full border-2 border-white/80 bg-teal-700 font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {rep.firstName[0]}
      {rep.lastName[0]}
    </span>
  );
}

/** Charcoal profile band: who the customer just met, and one-tap ways to reach them. */
export function RepProfile({ rep }: { rep: SalesRep }) {
  const name = `${rep.firstName} ${rep.lastName}`;
  return (
    <header className="on-dark relative overflow-hidden bg-charcoal text-white">
      <div className="container-page relative py-10 md:py-14">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center gap-5">
            <RepAvatar rep={rep} />
            <div className="min-w-0">
              <h1 className="text-[clamp(1.75rem,1.4rem+1.5vw,2.375rem)] leading-tight font-semibold tracking-tight text-balance">
                {name}
              </h1>
              <p className="mt-1 text-slate-300">
                {rep.title} · {company.displayName}
              </p>
            </div>
          </div>
          {rep.note ? <p className="mt-6 text-lead text-slate-200">{rep.note}</p> : null}

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/connect/vcard" className={`${action} bg-white text-charcoal hover:bg-slate-100`}>
              <Download aria-hidden="true" className="size-4" />
              Save contact
            </a>
            {rep.workPhone ? (
              <a href={telHref(rep.workPhone)} className={`${action} border border-white/30 hover:border-white/60 hover:bg-white/5`}>
                <Phone aria-hidden="true" className="size-4" />
                Call
              </a>
            ) : null}
            <a href={`mailto:${rep.workEmail}`} className={`${action} border border-white/30 hover:border-white/60 hover:bg-white/5`}>
              <Mail aria-hidden="true" className="size-4" />
              Email
            </a>
            {rep.viber ? (
              <a href={viberHref(rep.viber)} className={`${action} border border-white/30 hover:border-white/60 hover:bg-white/5`}>
                <MessageCircle aria-hidden="true" className="size-4" />
                Viber
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
