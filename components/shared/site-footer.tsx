import Image from "next/image";
import Link from "next/link";
import { safeUrl } from "@/lib/utils";
import type { IFooterSection } from "@/types";

export function SiteFooter({ section }: { section: IFooterSection }) {
  return (
    <footer className="bg-surface-dark border-t border-divider-dark pt-16 pb-8 px-6">
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Image
                src={section.brandImage || "/images/icon.png"}
                alt={section.brandName || "e-Teaching"}
                width={28}
                height={28}
                className="object-contain brightness-0 invert opacity-80"
              />
              <span className="text-[14.4px] font-bold uppercase tracking-[0.144px] text-on-dark">
                {section.brandName || "e-Teaching"}
              </span>
            </div>
            <p className="text-[14px] font-normal leading-[1.57] text-on-dark-mute">
              {section.tagline}
            </p>
          </div>

          <div>
            <h4 className="text-[14.4px] font-bold uppercase tracking-[0.144px] text-on-dark mb-4">
              {section.portalTitle}
            </h4>
            <ul className="space-y-2">
              {section.portals.map((link) => (
                <li key={link.href}>
                  <Link
                    href={safeUrl(link.href) || "/programs"}
                    className="text-[14px] text-on-dark-mute hover:text-on-dark no-underline transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[14.4px] font-bold uppercase tracking-[0.144px] text-on-dark mb-4">
              {section.legalTitle}
            </h4>
            <ul className="space-y-2">
              {section.legalLinks.map((item) => (
                <li key={item}>
                  <span className="text-[14px] text-on-dark-mute cursor-default">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-divider-dark mt-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[12px] text-zinc-500 font-normal">
            &copy; {new Date().getFullYear()} {section.copyright}
          </p>
          <p className="text-[12px] text-zinc-500 font-normal">
            {section.credit}
          </p>
        </div>
      </div>
    </footer>
  );
}
