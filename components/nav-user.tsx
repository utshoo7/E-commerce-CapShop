"use client"

import {
  IconCreditCard,
  IconDotsVertical,
  IconLogout,
  IconNotification,
  IconUserCircle,
} from "@tabler/icons-react"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface AdminData {
  id: string;
  name: string;
  email: string;
  image?: string;
}

export function NavUser() {
  const { isMobile } = useSidebar()
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminData | null>(null);
  const [isPending, setIsPending] = useState(true);

  useEffect(() => {
    const fetchAdminSession = async () => {
      try {
        const response = await fetch('/api/auth/admin/profile');
        if (response.ok) {
          const data = await response.json();
          setAdmin(data);
        } else {
          setAdmin(null);
        }
      } catch (error) {
        console.error('Error fetching admin session:', error);
        setAdmin(null);
      } finally {
        setIsPending(false);
      }
    };

    fetchAdminSession();
  }, []);

  useEffect(() => {
    if (!isPending && !admin) {
      router.push("/admin/login");
    }
  }, [isPending, admin, router]);

  if (isPending)
    return <p className="text-center mt-8 text-white">Loading...</p>;
  if (!admin)
    return <p className="text-center mt-8 text-white">Redirecting...</p>;

  const user = admin;

  async function handleLogout() {
    try {
      // Call admin logout endpoint to clear session cookie
      await fetch('/api/auth/admin/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Error logging out:', error);
    }
    
    // Redirect to home page
    router.push("/");
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg grayscale">
                <AvatarImage src={user.image || ""} alt={user.name} />
                <AvatarFallback className="rounded-lg">
                  {user.name?.charAt(0) || "A"}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {user.email}
                </span>
              </div>
              <IconDotsVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={user.image || ""} alt={user.name} />
                  <AvatarFallback className="rounded-lg">
                    {user.name?.charAt(0) || "A"}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
              <IconLogout />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
