import {
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Flag,
  Gavel,
  Globe2,
  Landmark,
  Map,
  MapPinned,
  Scale,
  ShieldCheck,
} from "lucide-react";

export const sidebarItems = [
  {
    id: "geographique",
    label: "Géographique",
    icon: Globe2,
    href: "/dashboard/geographique",
    roles: ["ADMIN", "AGENT"],
    subItems: [
      {
        id: "geographique-pays",
        label: "Pays",
        href: "/dashboard/geographique/pays",
        icon: Flag,
        roles: ["ADMIN", "AGENT"],
      },
      {
        id: "geographique-wilaya",
        label: "Wilaya",
        href: "/dashboard/geographique/wilaya",
        icon: Map,
        roles: ["ADMIN", "AGENT"],
      },
      {
        id: "geographique-commune",
        label: "Commune",
        href: "/dashboard/geographique/commune",
        icon: MapPinned,
        roles: ["ADMIN", "AGENT"],
      },
    ],
  },
  {
    id: "bancaire",
    label: "Bancaire",
    icon: Landmark,
    href: "/dashboard/bancaire",
    roles: ["ADMIN", "AGENT"],
    subItems: [
      {
        id: "bancaire-etablissement",
        label: "Établissement",
        href: "/dashboard/bancaire/etablissement",
        icon: Building2,
        roles: ["ADMIN", "AGENT"],
      },
      {
        id: "bancaire-agence",
        label: "Agence",
        href: "/dashboard/bancaire/agence",
        icon: Landmark,
        roles: ["ADMIN", "AGENT"],
      },
      {
        id: "bancaire-statut-compte",
        label: "Statut compte",
        href: "/dashboard/bancaire/statut-compte",
        icon: CheckCircle2,
        roles: ["ADMIN", "AGENT"],
      },
    ],
  },
  {
    id: "reglementaire",
    label: "Réglementaire",
    icon: Gavel,
    href: "/dashboard/reglementaire",
    roles: ["ADMIN", "AGENT"],
    subItems: [
      {
        id: "reglementaire-nif",
        label: "NIF",
        href: "/dashboard/reglementaire/nif",
        icon: FileText,
        roles: ["ADMIN", "AGENT"],
      },
      {
        id: "reglementaire-forme-juridique",
        label: "Forme juridique",
        href: "/dashboard/reglementaire/forme-juridique",
        icon: Scale,
        roles: ["ADMIN", "AGENT"],
      },
      {
        id: "reglementaire-activite",
        label: "Activité",
        href: "/dashboard/reglementaire/activite",
        icon: Briefcase,
        roles: ["ADMIN", "AGENT"],
      },
    ],
  },
];

export const sideBarColors = {
  bg: "bg-white",
  border: "border-[#B8912F]/20",
  item: {
    default: "text-gray-600 hover:text-[#0B2E59]",
    defaultBg: "hover:bg-[#B8912F]/5",
    active: "text-[#0B2E59]",
    activeBg: "bg-[#B8912F]/10",
    activeBorder: "border-[#0B2E59]",
    shadow: "shadow-[#B8912F]/10",
  },
  subItem: {
    default: "text-gray-500 hover:text-[#0B2E59]",
    defaultBg: "hover:bg-[#B8912F]/5",
    active: "text-[#0B2E59]",
    activeBg: "bg-[#B8912F]/10",
    border: "border-[#B8912F]/20",
  },
  accent: "bg-[#0B2E59]",
  dot: "bg-[#B8912F]",
};

export const sideBarContainerVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, ease: "easeOut", staggerChildren: 0.07 },
  },
  exit: {
    x: -300,
    opacity: 0,
    transition: { duration: 0.4, ease: "easeInOut" },
  },
};

export const sideBarItemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, ease: "easeOut" },
  },
  exit: { opacity: 0, x: -20, transition: { duration: 0.25 } },
};

export const sideBarSubItemVariants = {
  hidden: { opacity: 0, height: 0, y: -8 },
  visible: {
    opacity: 1,
    height: "auto",
    y: 0,
    transition: { duration: 0.35, ease: "easeOut", staggerChildren: 0.04 },
  },
  exit: { opacity: 0, height: 0, y: -8, transition: { duration: 0.25 } },
};

// header
export const headerColors = {
  bg: "bg-white",
  border: "border-[#B8912F]/20",
  menuBtn: "bg-[#0B2E59]",
  clock: {
    bg: "bg-[#B8912F]/5",
    border: "border-[#B8912F]/20",
    icon: "text-[#0B2E59]",
    time: "text-[#0B2E59]",
    date: "text-[#B8912F]",
  },
  userCard: {
    bg: "bg-[#B8912F]/5",
    border: "border-[#B8912F]/20",
    avatar: "from-[#0B2E59] to-[#B8912F]",
    name: "text-[#0B2E59]",
    role: "text-[#0B2E59]",
  },
  logoutBtn: "bg-white hover:bg-[#0B2E59]/5 border-red/30 text-red-500",
  title: "text-[#0B2E59]",
  subtitle: "text-[#B8912F]",
};

export const headerGetRoleIcon = (role) => {
  switch (role) {
    case "ADMIN":
      return <ShieldCheck className="size-5 mr-2 text-[#0B2E59]" />;
    case "AGENT":
      return <Building2 className="size-6 text-[#0B2E59]" />;
    default:
      return <Building2 className="size-6 text-[#0B2E59]" />;
  }
};

export const headerGetRoleLabel = (role) => {
  switch (role) {
    case "ADMIN":
      return "Admin";
    case "AGENT":
      return "Agent";
    default:
      return role || "Agent";
  }
};
