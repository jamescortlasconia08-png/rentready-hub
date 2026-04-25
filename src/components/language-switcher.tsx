import { Languages } from "lucide-react";
import { useLanguage, Language } from "@/hooks/use-language";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const labels: Record<Language, { code: string; name: string }> = {
  en: { code: "EN", name: "English" },
  tl: { code: "TL", name: "Tagalog" },
  ceb: { code: "CEB", name: "Bisaya" },
};

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border bg-surface-elevated text-xs font-medium hover:border-primary/40 transition-smooth ${className}`}
        aria-label={t("lang.label")}
      >
        <Languages className="w-3.5 h-3.5" />
        {labels[lang].code}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[140px]">
        <DropdownMenuLabel className="text-xs">{t("lang.label")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {(Object.keys(labels) as Language[]).map((l) => (
          <DropdownMenuItem
            key={l}
            onClick={() => setLang(l)}
            className={lang === l ? "font-semibold text-primary" : ""}
          >
            {labels[l].name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
