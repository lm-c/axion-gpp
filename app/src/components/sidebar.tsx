"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Home,
  Menu,
  Package,
  Settings,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const [cadastrosOpen, setCadastrosOpen] = React.useState(() =>
    pathname.startsWith("/cadastros")
  );
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);

  const isActive = (path: string) =>
    pathname === path || pathname.startsWith(path + "/");

  const menuItems = [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: Home,
    },
    {
      title: "Cadastros",
      icon: Settings,
      submenu: [
        {
          title: "Cadastro de Usuário",
          href: "/cadastros/usuarios",
          icon: Users,
        },
        {
          title: "Cadastro de Máquina",
          href: "/cadastros/maquinas",
          icon: Package,
        },
        {
          title: "Cadastro de Operação",
          href: "/cadastros/operacoes",
          icon: Clock,
        },
      ],
    },
  ];

  const MenuItem = ({
    item,
    isSubmenu = false,
  }: {
    item: any;
    isSubmenu?: boolean;
  }) => {
    const Icon = item.icon;
    const active = isActive(item.href);

    return (
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
          active ? "bg-accent text-accent-foreground" : "text-muted-foreground",
          isSubmenu && "ml-2 mt-1 mb-1",
          isMobileOpen && "w-full"
        )}
        onClick={() => setIsMobileOpen(false)}
      >
        {Icon && <Icon className="h-4 w-4" />}
        <span>{item.title}</span>
      </Link>
    );
  };

  const MenuWithSubmenu = ({ item }: { item: any }) => {
    const Icon = item.icon;
    const hasActiveSubmenu = item.submenu?.some((subitem: any) =>
      isActive(subitem.href)
    );

    return (
      <div className="space-y-1">
        <div
          className={cn(
            "w-full justify-start gap-3 rounded-lg text-sm font-medium",
            hasActiveSubmenu
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground"
          )}
        >
          <div className="px-3">
            <div className="flex items-center gap-3 py-2">
              {Icon && <Icon className="h-4 w-4" />}
              <span className="flex-1 text-left">{item.title}</span>
            </div>
          </div>
          <div className="pl-2">
            {item.submenu.map((subitem: any, index: number) => (
              <MenuItem key={index} item={subitem} isSubmenu={true} />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const SidebarContent = () => (
    <div className={cn("space-y-4 py-4 h-full overflow-y-auto", className)}>
      <div className="px-4 py-2">
        <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">Menu</h2>
        <div className="space-y-1">
          {menuItems.map((item, index) => (
            <div key={index}>
              {item.submenu ? (
                <>
                  <button
                    type="button"
                    className={cn(
                      "w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                      item.submenu?.some((subitem: any) =>
                        isActive(subitem.href)
                      ) || cadastrosOpen
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground"
                    )}
                    onClick={() => setCadastrosOpen((prev) => !prev)}
                  >
                    {item.icon && <item.icon className="h-4 w-4" />}
                    <span className="flex-1 text-left">{item.title}</span>
                    {cadastrosOpen ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>

                  <div
                    className={cn(
                      "overflow-hidden transition-all duration-300 ease-in-out",
                      cadastrosOpen
                        ? "max-h-64 opacity-100"
                        : "max-h-0 opacity-0"
                    )}
                  >
                    <div className="pl-2">
                      {item.submenu.map((subitem: any, idx: number) => (
                        <MenuItem key={idx} item={subitem} isSubmenu={true} />
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <MenuItem item={item} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sidebar */}
      <div className="md:hidden">
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="fixed left-4 top-4 z-50"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0 h-screen">
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:block h-full">
        <div
          className={cn(
            "w-64 h-full border-r bg-background flex flex-col",
            className
          )}
        >
          <SidebarContent />
        </div>
      </div>
    </>
  );
}
