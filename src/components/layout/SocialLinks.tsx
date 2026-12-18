import type { ChannelDef } from "@/config/site";
import type { Channel } from "@/lib/settings";
import { Behance, Facebook, Instagram, LinkedIn, Mail, Phone, TikTok, WhatsApp, XLogo, YouTube } from "@/components/ui/Icons";

export const channelIcons: Record<NonNullable<ChannelDef["icon"]>, typeof Mail> = {
  mail: Mail,
  phone: Phone,
  instagram: Instagram,
  facebook: Facebook,
  linkedin: LinkedIn,
  behance: Behance,
  x: XLogo,
  tiktok: TikTok,
  youtube: YouTube,
  whatsapp: WhatsApp,
};

/** Props for an outbound channel link (mail/phone open in place, the rest in a new tab). */
export const channelLinkProps = (href: string) =>
  /^(mailto|tel):/.test(href) ? {} : { target: "_blank", rel: "noopener noreferrer me" };

type Props = { channels: Channel[]; className?: string; size?: number };

export function SocialLinks({ channels, className = "", size = 18 }: Props) {
  return (
    <ul className={`flex items-center gap-5 ${className}`}>
      {channels.map(({ key, label, href, icon }) => {
        const Icon = icon ? channelIcons[icon] : null;
        return (
          <li key={key}>
            <a href={href} {...channelLinkProps(href)} aria-label={label} className="block opacity-75 transition hover:text-accent hover:opacity-100">
              {Icon ? <Icon width={size} height={size} /> : <span className="text-sm">{label}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
