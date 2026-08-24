import { Briefcase, CheckCircle, Layers } from "lucide-react";
import { MdBlock } from "react-icons/md";

// ==== Palette Banque d'Algérie ====
// Bleu marine #0B2E59 (accent principal) et Or #B8912F (accent secondaire)
// -> aucune teinte de vert, rose, violet ou bleu clair pour le chrome de l'UI
// Le vert/rouge est conservé uniquement pour la sémantique "Actif / Inactif"

export const activitesSectionColors = {
  light: {
    bg: "bg-[#0B2E59]/5",
    card: "bg-white backdrop-blur-xl",
    border: "border-[#B8912F]/20",
    text: {
      primary: "text-[#0B2E59]",
      secondary: "text-gray-600",
      accent: "text-[#B8912F]",
    },
    button: {
      primary:
        "bg-gradient-to-r from-[#0B2E59] to-[#123A6E] hover:from-[#0A2749] hover:to-[#0F3260] text-white",
      secondary:
        "bg-white hover:bg-[#0B2E59]/5 text-[#0B2E59] border border-[#0B2E59]/20",
      danger:
        "bg-white hover:bg-[#0B2E59]/5 text-[#0B2E59] border border-[#0B2E59]/30",
      gold: "bg-gradient-to-r from-[#B8912F] to-[#C9A43C] hover:from-[#A67F27] hover:to-[#B8912F] text-white",
    },
    status: {
      active: "bg-emerald-100 text-emerald-800 border-emerald-200",
      inactive: "bg-red-100 text-red-800 border-red-200",
    },
    hover: "hover:shadow-xl hover:shadow-[#0B2E59]/10",
    input:
      "bg-white border-[#0B2E59]/20 focus:border-[#0B2E59] focus:ring-[#0B2E59] text-[#0B2E59] placeholder:text-gray-400",
  },
  dark: {
    bg: "bg-gradient-to-br from-[#0A1E33] via-[#0B2540] to-[#08172A]",
    card: "bg-[#0B2E59]/20 backdrop-blur-xl",
    border: "border-[#B8912F]/20",
    text: {
      primary: "text-gray-100",
      secondary: "text-gray-300",
      accent: "text-[#D9B657]",
    },
    button: {
      primary:
        "bg-gradient-to-r from-[#123A6E] to-[#1A4A85] hover:from-[#0F3260] hover:to-[#153E72] text-white",
      secondary:
        "bg-[#0B2E59]/40 hover:bg-[#0B2E59]/60 text-gray-100 border border-[#B8912F]/30",
      danger:
        "bg-[#0B2E59]/40 hover:bg-[#0B2E59]/60 text-gray-100 border border-[#B8912F]/30",
      gold: "bg-gradient-to-r from-[#B8912F] to-[#C9A43C] hover:from-[#A67F27] hover:to-[#B8912F] text-white",
    },
    status: {
      active: "bg-emerald-900/40 text-emerald-300 border-emerald-700",
      inactive: "bg-red-700/40 text-red-300 border-red-600",
    },
    hover: "hover:shadow-2xl hover:shadow-[#B8912F]/10",
    input:
      "bg-[#0B2E59]/30 border-[#B8912F]/30 focus:border-[#B8912F] focus:ring-[#B8912F] text-gray-100",
  },
};

export const createActiviteModalColors = {
  light: {
    bg: "bg-black/50",
    modal: "bg-white backdrop-blur-xl",
    border: "border-[#B8912F]/20",
    text: {
      primary: "text-[#0B2E59]",
      secondary: "text-gray-600",
      accent: "text-[#B8912F]",
      error: "text-red-600",
      success: "text-emerald-600",
    },
    button: {
      primary:
        "bg-gradient-to-r from-[#0B2E59] to-[#123A6E] hover:from-[#0A2749] hover:to-[#0F3260] text-white",
      secondary:
        "bg-white hover:bg-[#0B2E59]/5 text-[#0B2E59] border border-[#0B2E59]/20",
      create:
        "bg-gradient-to-r from-[#B8912F] to-[#8A6D22] hover:from-[#A67F27] hover:to-[#7A5F1D] text-white",
    },
    input:
      "bg-white border-[#0B2E59]/20 focus:border-[#0B2E59] focus:ring-[#0B2E59] text-[#0B2E59] placeholder:text-gray-400",
    inputError:
      "border-red-400 focus:border-red-500 focus:ring-red-500 text-[#0B2E59] placeholder:text-gray-400",
    inputSuccess:
      "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500 text-[#0B2E59] placeholder:text-gray-400",
  },
  dark: {
    bg: "bg-black/70",
    modal: "bg-[#0A1E33]/95 backdrop-blur-xl",
    border: "border-[#B8912F]/20",
    text: {
      primary: "text-gray-100",
      secondary: "text-gray-300",
      accent: "text-[#D9B657]",
      error: "text-red-400",
      success: "text-emerald-400",
    },
    button: {
      primary:
        "bg-gradient-to-r from-[#123A6E] to-[#1A4A85] hover:from-[#0F3260] hover:to-[#153E72] text-white",
      secondary:
        "bg-[#0B2E59]/40 hover:bg-[#0B2E59]/60 text-gray-100 border border-[#B8912F]/30",
      create:
        "bg-gradient-to-r from-[#B8912F] to-[#8A6D22] hover:from-[#A67F27] hover:to-[#7A5F1D] text-white",
    },
    input:
      "bg-[#0B2E59]/30 border-[#B8912F]/30 focus:border-[#B8912F] focus:ring-[#B8912F] text-white",
    inputError:
      "border-red-500 focus:border-red-400 focus:ring-red-400 text-gray-200",
    inputSuccess:
      "border-emerald-500 focus:border-emerald-400 focus:ring-emerald-400 text-white",
  },
};

export const updateActiviteModalColors = createActiviteModalColors;

// objects
export const statusLabels = {
  active: "Actif",
  inactive: "Inactif",
};

// functions
// isActive peut être null dans les données existantes (non renseigné côté backend) :
// on le traite comme "Inactif" par défaut.
export const getStatusIcon = (status) => {
  switch (status) {
    case true:
      return CheckCircle;
    default:
      return MdBlock;
  }
};

export const activiteIcon = Briefcase;
export const activiteSectionIcon = Layers;

// variants
export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.6,
      staggerChildren: 0.1,
    },
  },
};

export const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 20,
    transition: {
      duration: 0.2,
      ease: "easeIn",
    },
  },
};

export const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};