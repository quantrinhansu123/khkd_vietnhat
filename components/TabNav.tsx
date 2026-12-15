"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navLinks } from "@/lib/data";

const planningPaths = ["/", "/ban-do", "/bsc-kpi", "/ke-hoach", "/tien-do", "/bo-quy-trinh"];
const groups = { planning: "Kế hoạch", execution: "Thực hiện" } as const;
type Group = keyof typeof groups;

export default function TabNav() {
  const pathname = usePathname();
  const [selection, setSelection] = useState<{ path: string; group: Group }>();
  const planning = planningPaths.flatMap((path) => navLinks.filter((link) => link.href === path));
  const execution = navLinks.filter((link) => !planningPaths.includes(link.href));
  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  const group = selection?.path === pathname ? selection.group
    : execution.some((link) => isActive(link.href)) ? "execution" : "planning";

  return (
    <nav className="grouped-nav" aria-label="Chuyên mục">
      <div className="nav-group-switch" role="group" aria-label="Nhóm chuyên mục">
        {(Object.keys(groups) as Group[]).map((name) => (
          <button type="button" key={name} aria-controls="nav-section-links" aria-pressed={group === name}
            onClick={() => setSelection({ path: pathname, group: name })}>
            {groups[name]}
          </button>
        ))}
      </div>
      <div id="nav-section-links" className="tab-nav">
      {(group === "planning" ? planning : execution).map((link) => {
        const active = isActive(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={active ? "tab-active" : undefined}
            aria-current={active ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
      </div>
    </nav>
  );
}
