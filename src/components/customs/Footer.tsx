import { Github, Linkedin, Mail } from "lucide-react";
import type { Content } from "@/lib/content";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = { lang: Locale; dict: Dictionary["footer"]; profile: Content["profile"] };

export const Footer = ({ dict, profile }: Props) => {
  const links = [
    { href: `mailto:${profile.email}`, label: "Email", icon: Mail },
    { href: profile.linkedin, label: "LinkedIn", icon: Linkedin },
    { href: profile.github, label: "GitHub", icon: Github },
  ];

  return (
    <footer className="border-t">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8">
        <div className="flex flex-col items-center space-y-3">
          <p className="text-center text-sm text-muted-foreground">{dict.tagline}</p>
        </div>
        <div className="flex flex-col pt-2 justify-between items-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Mayeul Deries
          </p>
          <div className="flex gap-8 md:pt-2">
            {links.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="mt-4 md:mt-0 text-muted-foreground hover:text-primary transition"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
