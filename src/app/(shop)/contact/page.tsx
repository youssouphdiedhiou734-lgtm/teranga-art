import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContentShell } from "@/components/content/content-shell";
import { ContactForm } from "@/components/content/contact-form";
import { getSettings } from "@/lib/data";

export const metadata = { title: "Contact", description: "Une question sur une pièce ou une commande ? Écrivez à TERANGA ART." };

export default async function ContactPage() {
  const { contact } = await getSettings();
  const items = [
    { icon: MapPin, label: "Adresse", value: contact.address },
    contact.phone && { icon: Phone, label: "Téléphone", value: contact.phone },
    contact.email && { icon: Mail, label: "E-mail", value: contact.email, href: `mailto:${contact.email}` },
    contact.whatsapp && { icon: MessageCircle, label: "WhatsApp", value: `+${contact.whatsapp}`, href: `https://wa.me/${contact.whatsapp}` },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <ContentShell eyebrow="Service client" title="Contactez-nous" intro="Une question sur une pièce, une commande ou une livraison ? Nous vous répondons rapidement." wide>
      <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
          <h2 className="font-display mb-6 text-2xl">Écrire un message</h2>
          <ContactForm />
        </section>
        <aside className="space-y-6">
          <ul className="space-y-4">
            {items.map((i) => (
              <li key={i.label} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-ink"><i.icon size={18} /></span>
                <span>
                  <span className="label !mb-0">{i.label}</span>
                  {i.href ? <a href={i.href} className="block break-all hover:text-accent" {...(i.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{i.value}</a> : <span className="block">{i.value}</span>}
                </span>
              </li>
            ))}
          </ul>
          <div className="rounded-2xl bg-surface-2 p-5 text-sm">
            <p className="font-semibold">Avant d&apos;écrire</p>
            <p className="mt-1 text-ink-soft">Les réponses aux questions fréquentes (livraison, paiement, retours) sont dans la <Link href="/faq" className="text-accent underline">FAQ</Link>.</p>
          </div>
          <p className="text-xs text-ink-soft">Coordonnées de démonstration (projet pédagogique).</p>
        </aside>
      </div>
    </ContentShell>
  );
}
