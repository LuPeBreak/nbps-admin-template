import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface DashboardShortcutProps {
  href: string;
  title: string;
  description: string;
  icon: ReactNode;
  className?: string;
}

export function DashboardShortcut({
  href,
  title,
  description,
  icon,
  className,
}: DashboardShortcutProps) {
  return (
    <Link href={href} className={className}>
      <div className="rounded-2xl border bg-card/50 p-4 backdrop-blur-sm transition-all hover:border-primary/50 hover:bg-card hover:shadow-lg max-md:flex max-md:items-center max-md:gap-3 md:p-6">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 md:mb-3">
          {icon}
        </div>
        <div className="md:contents">
          <p className="font-semibold">{title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <ChevronRight className="ml-auto size-5 shrink-0 text-muted-foreground md:hidden" />
      </div>
    </Link>
  );
}
