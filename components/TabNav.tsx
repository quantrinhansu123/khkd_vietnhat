"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navLinks } from "@/lib/data";

const planningPaths = ["/", "/ly-thuyet-su-dung", "/ban-do", "/bsc-kpi", "/ke-hoach", "/dong-tien", "/tien-do", "/bo-quy-trinh"];
const groups = { planning: "Kế hoạch", execution: "Thực hiện" } as const;
type Group = keyof typeof groups;
const executionGroups = {
  operations: { label: "Vận hành", paths: ["/hanh-dong", "/cong-viec-phong", "/co-cau-chi-phi"] },
  customers: { label: "Khách hàng", paths: ["/khach-hang", "/lead"] },
  marketing: { label: "Kinh doanh", paths: ["/doi-thu", "/app-dang-bai", "/bao-gia"] },
  resources: { label: "Nguồn lực", paths: ["/nhan-su", "/san-pham"] },
};
type ExecutionGroup = keyof typeof executionGroups;
const executionKeys = Object.keys(executionGroups) as ExecutionGroup[];

export default function TabNav() {
  const pathname = usePathname();
  const [selection, setSelection] = useState<{ path: string; group: Group }>();
  const [executionSelection, setExecutionSelection] = useState<{ path: string; group: ExecutionGroup }>();
  const planning = planningPaths.flatMap((path) => navLinks.filter((link) => link.href === path));
  const execution = navLinks.filter((link) => !planningPaths.includes(link.href));
  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  const group = selection?.path === pathname ? selection.group
    : execution.some((link) => isActive(link.href)) ? "execution" : "planning";
  const executionGroup = executionSelection?.path === pathname ? executionSelection.group
    : executionKeys.find((key) => executionGroups[key].paths.some(isActive)) ?? "operations";
  const links = group === "planning" ? planning
    : execution.filter((link) => executionGroups[executionGroup].paths.includes(link.href));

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
      {group === "execution" && (
        <div className="nav-group-switch" role="group" aria-label="Nhóm thực hiện">
          {executionKeys.map((key) => (
            <button type="button" key={key} aria-controls="nav-section-links" aria-pressed={executionGroup === key}
              onClick={() => setExecutionSelection({ path: pathname, group: key })}>
              {executionGroups[key].label}
            </button>
          ))}
        </div>
      )}
      <div id="nav-section-links" className="tab-nav">
      {links.map((link) => {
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
