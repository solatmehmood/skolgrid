import React from "react";
import {
  Activity,
  AlertCircle,
  Award,
  BookOpen,
  Building2,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  FileBarChart,
  GraduationCap,
  Layers,
  LayoutDashboard,
  MapPin,
  Megaphone,
  MessageSquare,
  PlayCircle,
  Receipt,
  Settings,
  ShieldAlert,
  Sliders,
  Trash2,
  TrendingUp,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import type { NavIconName } from "@/lib/config/navigation";

export function NavIcon({
  name,
  className = "h-[18px] w-[18px]",
}: {
  name: NavIconName;
  className?: string;
}) {
  switch (name) {
    case "layout-dashboard":
      return <LayoutDashboard className={className} />;
    case "trending-up":
      return <TrendingUp className={className} />;
    case "building-2":
      return <Building2 className={className} />;
    case "credit-card":
      return <CreditCard className={className} />;
    case "sliders":
      return <Sliders className={className} />;
    case "shield-alert":
      return <ShieldAlert className={className} />;
    case "trash-2":
      return <Trash2 className={className} />;
    case "play-circle":
      return <PlayCircle className={className} />;
    case "settings":
      return <Settings className={className} />;
    case "map-pin":
      return <MapPin className={className} />;
    case "users":
      return <Users className={className} />;
    case "wallet":
      return <Wallet className={className} />;
    case "activity":
      return <Activity className={className} />;
    case "megaphone":
      return <Megaphone className={className} />;
    case "message-square":
      return <MessageSquare className={className} />;
    case "graduation-cap":
      return <GraduationCap className={className} />;
    case "calendar-check":
      return <CalendarCheck className={className} />;
    case "video":
      return <Video className={className} />;
    case "clipboard-list":
      return <ClipboardList className={className} />;
    case "file-bar-chart":
      return <FileBarChart className={className} />;
    case "receipt":
      return <Receipt className={className} />;
    case "book-open":
      return <BookOpen className={className} />;
    case "award":
      return <Award className={className} />;
    case "alert-circle":
      return <AlertCircle className={className} />;
    case "layers":
      return <Layers className={className} />;
  }
}
