import { Github, Linkedin, Mail } from "lucide-react";
import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

type Props = { dict: Dictionary["footer"]; profile: Content["profile"] };

export const Footer = ({ dict, profile }: Props) => {
  const links = [
    { href: `mailto:${profile.email}`, label: "Email", icon: Mail },
    { href: profile.linkedin, label: "LinkedIn", icon: Linkedin },
    { href: profile.github, label: "GitHub", icon: Github },
  ];

  return (
    <footer className="border-t border-gray-200 dark:border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8">
        <div className="flex flex-col items-center space-y-3">
          <div className="text-xl font-bold text-black dark:text-white">Mayeul Deries</div>
          <p className="text-center text-xs sm:text-sm text-muted-foreground max-w-lg">{profile.roles.join(" | ")}</p>
          <span className="w-full text-center sm:w-auto text-sm text-gray-600 dark:text-neutral-300">{dict.builtWith}</span>
        </div>
        <div className="flex flex-col pt-2 justify-between items-center">
          <p className="text-sm text-gray-500 dark:text-neutral-400">
            © {new Date().getFullYear()} {dict.rights}
          </p>
          <div className="flex gap-8 md:pt-2">
            {links.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="mt-4 md:mt-0 text-gray-500 dark:text-white hover:text-black dark:hover:text-neutral-300 transition"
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
