"use client";
import { motion } from "framer-motion";
import Cookies from "js-cookie";
import { Clock, LogOut, Menu, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSidebar } from "@/app/contexts/SideBarContext";
import { useUser } from "@/app/contexts/UserContext"; 
import config from "@/app/config/environment";
import {
  headerColors as colors,
  headerGetRoleIcon as getRoleIcon,
  headerGetRoleLabel as getRoleLabel,
} from "./LayoutStaticData";

const Header = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { isSidebarOpen, toggleSidebar } = useSidebar();
  const { user } = useUser();
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch(`${config.apiUrl}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        Cookies.remove("authToken", {
          path: "/",
          secure: true,
          sameSite: "none",
        });
        router.push("/login");
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`
        ${colors.bg} ${colors.border}
        border-b-2 backdrop-blur-xl shadow-md
        px-4 md:px-8 py-3
        sticky top-0 z-50
        transition-all duration-300
      `}
    >
      {/* Barre bleue AT en haut */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#0B2E59]" />

      <div className="flex items-center justify-between space-x-8 w-full">
        {/* Burger, logo & titre */}
        <div className="flex items-center gap-4">
          {/* Burger */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleSidebar}
            className={`p-2.5 rounded-xl ${colors.menuBtn} shadow-md hover:shadow-lg transition-all duration-200`}
          >
            <motion.div
              animate={{ rotate: isSidebarOpen ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {isSidebarOpen ? (
                <X className="size-6 text-white" />
              ) : (
                <Menu className="size-6 text-white" />
              )}
            </motion.div>
          </motion.button>

          {/* Logo + Titre */}
          <motion.div
            className="flex items-center gap-4 ml-8"
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative size-16 flex-shrink-0">
              <Image
                src="/auth/logo.png"
                alt="Banque d'Algérie"
                fill
                className="object-contain"
              />
            </div>
            <div className="hidden sm:flex flex-col">
              <h1
                className={`text-lg md:text-xl font-extrabold tracking-wider ${colors.title}`}
              >
                Plateforme de gestion des référentiels
              </h1>
              <p
                className={`text-sm md:text-base font-semibold tracking-wider ${colors.subtitle}`}
              >
                Géographique · Bancaire · Réglementaire
              </p>
            </div>
          </motion.div>
        </div>

        {/* horloge , carte utilisateur & déconnexion */}
        <motion.div
          className="flex flex-row justify-between space-x-1 items-center gap-3"
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {/* Horloge */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className={`
              hidden md:flex items-center gap-3
              ${colors.clock.bg} border-2 ${colors.clock.border}
              px-4 py-3 rounded-xl shadow-sm relative overflow-hidden
            `}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            >
              <Clock className={`size-6 ${colors.clock.icon}`} />
            </motion.div>
            <div className="flex flex-col">
              <span
                className={`text-base font-bold tabular-nums tracking-wider ${colors.clock.time}`}
              >
                {currentTime.toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span
                className={`text-sm font-semibold tracking-wide ${colors.clock.date}`}
              >
                {currentTime.toLocaleDateString("fr-FR", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </span>
            </div>
            <motion.div
              className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#0B2E59] rounded-full"
              animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0 }}
            />
            <motion.div
              className="absolute bottom-1.5 left-1.5 w-1 h-1 bg-[#B8912F] rounded-full"
              animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            />
          </motion.div>

          {/* Carte utilisateur */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className={`
              hidden md:grid grid-cols-[auto_1fr] items-center gap-3
              ${colors.userCard.bg} border-2 ${colors.userCard.border}
              w-42 px-3 py-2.5 rounded-xl shadow-sm
              transition-all duration-200
            `}
          >
            {/* Nom + Rôle */}
            <div className="flex flex-col justify-center items-center">
              <span
                className={`text-[17px] w-fit ml-8 font-bold tracking-widest truncate ${colors.userCard.name}`}
              >
                {user ? `${user.username}`.trim() : "Utilisateur"}
              </span>
              <div
                className={`ml-6 flex flex-row justify-center items-center gap-1 text-[16px] font-semibold tracking-wider ${colors.userCard.role}`}
              >
                {getRoleIcon(user?.role)}
                <span className="ml-2">{getRoleLabel(user?.role)}</span>
              </div>
            </div>
          </motion.div>

          {/* Bouton déconnexion */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleLogout}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-xl border-2
              ${colors.logoutBtn}
              font-semibold tracking-wide text-base
              shadow-sm hover:shadow-md transition-all duration-200
            `}
          >
            <LogOut className="size-6 mr-4" />
            <span className="hidden sm:inline">Déconnexion</span>
          </motion.button>
        </motion.div>
      </div>
    </motion.header>
  );
};

export default Header;