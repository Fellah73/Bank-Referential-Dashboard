"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { useSidebar } from "@/app/contexts/SideBarContext";
import { useUser } from "@/app/contexts/UserContext";
import {
  sideBarColors as colors,
  sideBarContainerVariants as containerVariants,
  sideBarItemVariants as itemVariants,
  sidebarItems,
  sideBarSubItemVariants as subItemVariants,
} from "./LayoutStaticData";

const Sidebar = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [hoveredItem, setHoveredItem] = useState(null);
  const [hoveredSubItem, setHoveredSubItem] = useState(null);
  const [expandedItems, setExpandedItems] = useState(new Set());

  const pathname = usePathname();
  const { isSidebarOpen } = useSidebar();
  const { accessRoles } = useUser();

  useEffect(() => {
    let foundActiveTab = null;
    let itemToExpand = null;

    sidebarItems.forEach((item) => {
      if (item.subItems && !foundActiveTab) {
        const sub = [...item.subItems]
          .sort((a, b) => (b.href?.length || 0) - (a.href?.length || 0))
          .find(
            (s) =>
              s.href &&
              (pathname === s.href || pathname.startsWith(`${s.href}/`))
          );
        if (sub) {
          foundActiveTab = sub.id;
          itemToExpand = item.id;
          return;
        }
      }
      if (
        !foundActiveTab &&
        item.href !== "/dashboard" &&
        pathname.includes(item.href)
      ) {
        foundActiveTab = item.id;
      }
    });

    setActiveTab(foundActiveTab || "dashboard");
    if (itemToExpand)
      setExpandedItems((prev) => new Set([...prev, itemToExpand]));
  }, [pathname]);

  const toggleExpanded = (id) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleNavigation = (href) => {
    window.location.href = href;
  };

  return (
    <AnimatePresence mode="wait">
      {isSidebarOpen && (
        <motion.aside
          key="at-sidebar"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={`
            z-40 fixed left-0 top-[73px] bottom-0 w-64
            ${colors.bg} border-r-2 ${colors.border}
            shadow-xl backdrop-blur-xl
            flex flex-col transition-all duration-300
          `}
        >
          {/* Barre bleue en haut */}
          <div className="h-[3px] w-full bg-[#0B2E59]" />

          {/* Contenu du sidebar */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
            <nav className="px-4 py-6 space-y-1.5">
              <AnimatePresence>
                {sidebarItems
                  .filter((item) => item.roles.includes(useUser().user?.role))
                  .map((item, index) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    const isHovered = hoveredItem === item.id;
                    const isExpanded = expandedItems.has(item.id);
                    const hasActiveSubItem = item.subItems?.some(
                      (s) => activeTab === s.id
                    );

                    if (!accessRoles(item.id)) return null;

                    return (
                      <motion.div
                        key={item.id}
                        variants={itemVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={{ delay: index * 0.04 }}
                        className="relative"
                      >
                        {/* Indicateur actif */}
                        {(isActive || hasActiveSubItem) && (
                          <motion.div
                            layoutId="activeIndicator"
                            className={`absolute left-0 top-0 bottom-0 w-[3px] ${colors.accent} rounded-r-full`}
                            transition={{
                              type: "spring",
                              stiffness: 300,
                              damping: 30,
                            }}
                          />
                        )}

                        {/* Item principal */}
                        <motion.div
                          onMouseEnter={() => setHoveredItem(item.id)}
                          onMouseLeave={() => setHoveredItem(null)}
                          whileHover={{ x: 3, scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() =>
                            item.subItems
                              ? toggleExpanded(item.id)
                              : handleNavigation(item.href)
                          }
                          className={`
                          w-full flex items-center justify-between
                          px-4 py-3 ml-2 rounded-xl
                          cursor-pointer transition-all duration-200
                          relative overflow-hidden
                          ${
                            isActive || hasActiveSubItem
                              ? `${colors.item.activeBg} ${colors.item.active} border-l-[3px] ${colors.item.activeBorder} shadow-sm ${colors.item.shadow}`
                              : `${colors.item.default} ${colors.item.defaultBg}`
                          }
                        `}
                        >
                          <div className="flex items-center gap-3 z-10">
                            {Icon && (
                              <motion.div
                                animate={
                                  isActive || hasActiveSubItem
                                    ? {
                                        rotate: [0, 8, -8, 0],
                                        scale: [1, 1.1, 1],
                                      }
                                    : {}
                                }
                                transition={{
                                  duration: 2,
                                  repeat:
                                    isActive || hasActiveSubItem ? Infinity : 0,
                                }}
                              >
                                <Icon className="w-5 h-5" />
                              </motion.div>
                            )}
                            <span className="font-semibold tracking-wide text-sm">
                              {item.label}
                            </span>
                          </div>

                          {/* Flèche */}
                          <motion.div
                            animate={{
                              opacity:
                                isActive || isHovered || item.subItems ? 1 : 0,
                              x:
                                isActive || isHovered || item.subItems ? 0 : -8,
                              rotate: item.subItems && isExpanded ? 90 : 0,
                            }}
                            transition={{ duration: 0.2 }}
                          >
                            {item.subItems ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </motion.div>

                          {/* Brillance hover */}
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-[#0B2E59]/5 to-transparent -skew-x-12"
                            initial={{ x: "-100%" }}
                            animate={{ x: isHovered ? "200%" : "-100%" }}
                            transition={{ duration: 0.5 }}
                          />

                          {/* Points animés actif */}
                          {(isActive || hasActiveSubItem) && (
                            <>
                              <motion.div
                                className="absolute top-2 right-4 w-1 h-1 bg-[#0B2E59] rounded-full"
                                animate={{
                                  scale: [0, 1, 0],
                                  opacity: [0, 1, 0],
                                }}
                                transition={{
                                  duration: 2,
                                  repeat: Infinity,
                                  delay: 0,
                                }}
                              />
                              <motion.div
                                className="absolute bottom-2 right-8 w-1.5 h-1.5 bg-[#B8912F] rounded-full"
                                animate={{
                                  scale: [0, 1, 0],
                                  opacity: [0, 1, 0],
                                }}
                                transition={{
                                  duration: 2,
                                  repeat: Infinity,
                                  delay: 0.8,
                                }}
                              />
                            </>
                          )}
                        </motion.div>

                        {/* Sous-items */}
                        <AnimatePresence>
                          {item.subItems && isExpanded && (
                            <motion.div
                              variants={subItemVariants}
                              initial="hidden"
                              animate="visible"
                              exit="exit"
                              className="ml-6 mt-1.5 space-y-1 overflow-hidden"
                            >
                              {item.subItems
                                .filter((sub) =>
                                  sub.roles.includes(useUser().user?.role)
                                )
                                .map((subItem, subIndex) => {
                                  const SubIcon = subItem.icon;
                                  const isSubActive = activeTab === subItem.id;
                                  const isSubHovered =
                                    hoveredSubItem === subItem.id;

                                  return (
                                    <motion.div
                                      key={subItem.id}
                                      variants={itemVariants}
                                      transition={{ delay: subIndex * 0.04 }}
                                      onMouseEnter={() =>
                                        setHoveredSubItem(subItem.id)
                                      }
                                      onMouseLeave={() =>
                                        setHoveredSubItem(null)
                                      }
                                      className="relative"
                                    >
                                      {/* Ligne de connexion */}
                                      <div
                                        className={`absolute left-4 top-0 bottom-0 w-px ${colors.subItem.border}`}
                                      />
                                      <div
                                        className={`absolute left-4 top-1/2 w-3 h-px    ${colors.subItem.border}`}
                                      />

                                      <motion.div
                                        whileHover={{ x: 2, scale: 1.01 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() =>
                                          handleNavigation(subItem.href)
                                        }
                                        className={`
                                      flex items-center gap-3 pl-8 pr-4 py-2
                                      rounded-xl cursor-pointer transition-all duration-200
                                      relative overflow-hidden
                                      ${
                                        isSubActive
                                          ? `${colors.subItem.activeBg} ${colors.subItem.active}`
                                          : `${colors.subItem.default} ${colors.subItem.defaultBg}`
                                      }
                                    `}
                                      >
                                        {/* Point actif */}
                                        {isSubActive && (
                                          <motion.div
                                            layoutId="activeSubIndicator"
                                            className={`absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 ${colors.dot} rounded-full`}
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{
                                              type: "spring",
                                              stiffness: 400,
                                              damping: 20,
                                            }}
                                          />
                                        )}

                                        {SubIcon && (
                                          <SubIcon className="w-4 h-4 flex-shrink-0" />
                                        )}
                                        <span className="text-sm font-medium tracking-wide">
                                          {subItem.label}
                                        </span>

                                        <motion.div
                                          className="ml-auto"
                                          animate={{
                                            opacity:
                                              isSubActive || isSubHovered
                                                ? 1
                                                : 0,
                                            scale:
                                              isSubActive || isSubHovered
                                                ? 1
                                                : 0.8,
                                          }}
                                          transition={{ duration: 0.2 }}
                                        >
                                          <ChevronRight className="w-3 h-3" />
                                        </motion.div>

                                        {/* Brillance hover sub */}
                                        <motion.div
                                          className="absolute inset-0 bg-gradient-to-r from-transparent via-[#0B2E59]/5 to-transparent -skew-x-12"
                                          initial={{ x: "-100%" }}
                                          animate={{
                                            x: isSubHovered ? "200%" : "-100%",
                                          }}
                                          transition={{ duration: 0.4 }}
                                        />
                                      </motion.div>
                                    </motion.div>
                                  );
                                })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
              </AnimatePresence>
            </nav>
          </div>

          {/* Séparateur animé en bas */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="px-4 py-4"
          >
            <div className="h-px w-full bg-[#0B2E59]/20 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#0B2E59]/40 rounded-full"
                animate={{ x: ["-100%", "100%"] }}
                transition={{
                  duration: 3.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>
          </motion.div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

Sidebar.propTypes = {
  items: PropTypes.array,
  activeTab: PropTypes.string,
  setActiveTab: PropTypes.func,
};

export default Sidebar;
