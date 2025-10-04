"use client"

import * as React from "react"
import {
  Home,
  ShoppingCart,
  ChefHat,
  Package,
  Users,
  BarChart3,
  Settings,
  Receipt,
  CreditCard,
  Truck,
  Bell,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { useAuth } from "@/contexts/auth-context"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { profile } = useAuth()

  const data = {
    user: {
      name: profile?.display_name || "User",
      email: profile?.email || "user@example.com",
      avatar: profile?.avatar_url || "/avatars/default.jpg",
    },
    teams: [
      {
        name: "Main Branch",
        logo: Home,
        plan: "Active",
      },
    ],
    navMain: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: Home,
        isActive: true,
      },
      {
        title: "POS",
        url: "/pos",
        icon: ShoppingCart,
        items: [
          {
            title: "New Order",
            url: "/pos",
          },
          {
            title: "Order History",
            url: "/orders",
          },
          {
            title: "Active Orders",
            url: "/pos/active",
          },
        ],
      },
      {
        title: "Kitchen",
        url: "/kitchen",
        icon: ChefHat,
        items: [
          {
            title: "Kitchen Display",
            url: "/kitchen/display",
          },
          {
            title: "Order Queue",
            url: "/kitchen/queue",
          },
          {
            title: "Preparation Times",
            url: "/kitchen/times",
          },
        ],
      },
      {
        title: "Inventory",
        url: "/inventory",
        icon: Package,
        items: [
          {
            title: "Stock Levels",
            url: "/inventory/stock",
          },
          {
            title: "Ingredients",
            url: "/inventory/ingredients",
          },
          {
            title: "Low Stock Alerts",
            url: "/inventory/alerts",
          },
          {
            title: "Stock Adjustments",
            url: "/inventory/adjustments",
          },
        ],
      },
      {
        title: "Customers",
        url: "/customers",
        icon: Users,
        items: [
          {
            title: "Customer List",
            url: "/customers/list",
          },
          {
            title: "Loyalty Program",
            url: "/customers/loyalty",
          },
          {
            title: "Customer Analytics",
            url: "/customers/analytics",
          },
        ],
      },
      {
        title: "Reports",
        url: "/reports",
        icon: BarChart3,
        items: [
          {
            title: "Sales Reports",
            url: "/reports/sales",
          },
          {
            title: "Inventory Reports",
            url: "/reports/inventory",
          },
          {
            title: "Customer Reports",
            url: "/reports/customers",
          },
          {
            title: "Export Data",
            url: "/reports/export",
          },
        ],
      },
      {
        title: "Settings",
        url: "/settings",
        icon: Settings,
        items: [
          {
            title: "General",
            url: "/settings/general",
          },
          {
            title: "Products",
            url: "/settings/products",
          },
          {
            title: "Branches",
            url: "/settings/branches",
          },
          {
            title: "Users",
            url: "/settings/users",
          },
        ],
      },
    ],
    projects: [
      {
        name: "Receipts",
        url: "/receipts",
        icon: Receipt,
      },
      {
        name: "Payments",
        url: "/payments",
        icon: CreditCard,
      },
      {
        name: "Delivery",
        url: "/delivery",
        icon: Truck,
      },
      {
        name: "Notifications",
        url: "/notifications",
        icon: Bell,
      },
    ],
  }

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
