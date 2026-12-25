import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { NavIcon } from '@/components/layout/nav-icon';
import { useNavigation } from '@/hooks/use-navigation';
import { useSidebar } from '@/hooks/use-sidebar';
import type { NavGroup } from '@/lib/navigation';
import { cn } from '@/lib/utils';

function NavGroupSection({
  group,
  pathname,
  onNavigate,
}: {
  group: NavGroup;
  pathname: string;
  onNavigate: () => void;
}) {
  const containsActive = group.items.some((item) => item.path === pathname);
  const [expanded, setExpanded] = useState(false);
  const open = !group.secondary || expanded || containsActive;

  return (
    <SidebarGroup className="px-2 py-1.5">
      {group.secondary ? (
        <SidebarGroupLabel
          asChild
          className="h-7 w-full gap-1 text-sidebar-foreground hover:text-sidebar-accent-foreground"
        >
          <button type="button" aria-expanded={open} onClick={() => setExpanded((value) => !value)}>
            {group.title}
            <ChevronRight className={cn('size-3.5 transition-transform', open && 'rotate-90')} />
          </button>
        </SidebarGroupLabel>
      ) : (
        <SidebarGroupLabel className="h-7 text-sidebar-foreground">{group.title}</SidebarGroupLabel>
      )}
      {open && (
        <SidebarGroupContent>
          <SidebarMenu className="gap-0.5">
            {group.items.map((item) => {
              const active = item.path === pathname;
              return (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    asChild
                    isActive={active}
                    tooltip={`${group.title}: ${item.label}`}
                    className={cn(active && '[&>svg]:text-accent [&>img]:opacity-100')}
                  >
                    <Link
                      to={item.path}
                      aria-current={active ? 'page' : undefined}
                      onClick={onNavigate}
                    >
                      <NavIcon item={item} />
                      <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      )}
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const { groups } = useNavigation();
  const closeMobile = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-12 justify-center px-3 group-data-[collapsible=icon]:px-2">
        <Link
          to="/"
          onClick={closeMobile}
          className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <img src="/logo/ccs-logo-256.png" alt={t('ccsLogo.alt')} className="size-7 shrink-0" />
          <span className="text-[15px] font-semibold text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden">
            CCS
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="gap-0 pb-3">
        <nav aria-label={t('shell.openNavigation')} className="contents">
          {groups.map((group) => (
            <NavGroupSection
              key={group.id}
              group={group}
              pathname={pathname}
              onNavigate={closeMobile}
            />
          ))}
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}
