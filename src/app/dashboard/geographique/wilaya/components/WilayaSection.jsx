import config from "@/app/config/environment";
import { useUser } from "@/app/contexts/UserContext";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BanIcon,
  CheckIcon,
  Download,
  Edit3,
  Globe2,
  Languages,
  Plus,
  Search,
  Upload,
  X,
  XCircleIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CreateWilayaModal from "./CreateWilayaModal";
import ExportChoiceModal from "./ExportChoiceModal";
import ImportChoiceModal from "./ImportChoiceModal";
import ImportCommuneModal from "../[id]/communes/components/ImportCommuneModal";
import ImportWilayaModal from "./ImoprtWilayaModal";
import UpdateWilayaModal from "./UpdateWilayaModal";
import {
  containerVariants,
  getStatusIcon,
  itemVariants,
  statusLabels,
  wilayaSectionColors,
} from "./wilayaStaticData";

const WilayaSection = () => {
  const theme = "light";
  const { user } = useUser();
  const isAdmin = user?.role === "ADMIN";
  const [isExporting, setIsExporting] = useState(false);
  const [showImportChoiceModal, setShowImportChoiceModal] = useState(false);
  const [showExportChoiceModal, setShowExportChoiceModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showImportCommuneModal, setShowImportCommuneModal] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [wilayaPerPage, setWilayaPerPage] = useState(6);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalWilayas, setTotalWilayas] = useState(0);
  const [wilayas, setWilayas] = useState(null);
  const [filteredWilayas, setFilteredWilayas] = useState(null);
  const [searchedWilayas, setSearchedWilayas] = useState(null);
  const [search, setSearch] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedWilaya, setSelectedWilaya] = useState(null);
  const [isUpdated, setIsUpdated] = useState(true);

  const currentColors = wilayaSectionColors[theme];

  const router = useRouter();

  useEffect(() => {
    const fetchWilayas = async () => {
      try {
        const response = await fetch(
          `${config.apiUrl}/geographic/wilaya?size=${wilayaPerPage}&page=${currentPage}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
          }
        );

        if (!response.ok) {
          console.error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (!result.success) {
          console.error("Error fetching wilayas:", result.message);
        } else {
          setWilayas(result.data.content);
          setFilteredWilayas(result.data.content);
          setTotalWilayas(result.data.totalElements);
          setTotalPages(result.data.totalPages);
          if (isUpdated === true) {
            setIsUpdated(false);
          }
        }
      } catch (error) {
        console.error("Error fetching wilayas:", error);
      }
    };
    fetchWilayas();
  }, [currentPage, isUpdated]);

  useEffect(() => {
    if (!wilayas) return;
    if (searchTerm !== "" && searchTerm.length < 2) return;
    const source = search ? searchedWilayas : wilayas;
    if (!source) return;
    if (selectedStatus === "all") {
      setFilteredWilayas(source);
    } else {
      const filtered = source.filter(
        (w) => w.isActive === (selectedStatus === "active")
      );
      setFilteredWilayas(filtered);
    }
  }, [wilayas, selectedStatus, searchTerm, search, searchedWilayas]);

  useEffect(() => {
    if (!wilayas) return;
    if (!search) return;
    const searchLower = searchTerm.toLowerCase();
    if (searchLower.length < 2) return;
    setSelectedStatus("all");

    const searchWilayas = async () => {
      try {
        const response = await fetch(
          `${config.apiUrl}/geographic/wilaya/search?searchTerm=${searchTerm}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
          }
        );
        const result = await response.json();
        if (!result.success) {
          console.error("Error searching wilayas:", result.message);
        } else {
          setSearchedWilayas(result.data.content);
          setFilteredWilayas(result.data.content);
        }
      } catch (error) {
        console.error("Error searching wilayas:", error);
      }
    };
    searchWilayas();
  }, [wilayas, searchTerm, search]);

  const handleUpdateWilayaStatus = async (code, isActive) => {
    try {
      const response = await fetch(
        `${config.apiUrl}/geographic/wilaya/${code}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            status: isActive ? "disable" : "enable",
          }),
        }
      );

      const data = await response.json();

      if (!data.success) {
        console.error("Error updating wilaya status:", data.message);
      } else {
        setWilayas((prev) =>
          prev.map((w) => (w.code === code ? { ...w, isActive: !isActive } : w))
        );
        setFilteredWilayas((prev) =>
          prev.map((w) => (w.code === code ? { ...w, isActive: !isActive } : w))
        );
      }
    } catch (error) {
      console.error("Error updating wilaya status:", error);
    }
  };

  const handleExportBulk = async () => {
    setIsExporting(true);
    try {
      const response = await fetch(
        `${config.apiUrl}/geographic/wilaya/bulk-export`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        console.error(`Export failed with status: ${response.status}`);
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "wilayas_export.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting wilayas:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCommuneBulk = async () => {
    try {
      const response = await fetch(
        `${config.apiUrl}/geographic/commune/bulk-export`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        console.error(`Export failed with status: ${response.status}`);
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "communes_export.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting communes:", error);
    }
  };

  return (
    <>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className={`min-h-screen ${currentColors.bg} p-6 transition-all duration-500`}
      >
        <div className="max-w-5xl md:max-w-7xl mx-auto">
          {/* Header */}
          <motion.div variants={itemVariants} className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div
                  className={`p-3 rounded-2xl ${currentColors.card} ${currentColors.border} border shadow-lg`}
                >
                  <Globe2
                    className={`size-8 md:size-12 ${currentColors.text.accent}`}
                  />
                </div>
                <div>
                  <h1
                    className={`text-3xl font-bold tracking-wider ${currentColors.text.primary}`}
                  >
                    Gestion des Wilayas
                  </h1>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {isAdmin && (
                  <motion.button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsUpdated(false);
                      setShowCreateModal(true);
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-6 py-3 rounded-xl ${currentColors.button.gold} font-medium shadow-lg flex items-center space-x-2`}
                  >
                    <Plus className="size-5 md:size-8" />
                    <span>Nouvelle Wilaya</span>
                  </motion.button>
                )}

                {isAdmin && (
                  <motion.button
                    onClick={() => setShowImportChoiceModal(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-5 py-3 rounded-xl ${currentColors.button.secondary} font-medium shadow-lg flex items-center space-x-2`}
                  >
                    <Upload className="size-5" />
                    <span className="hidden sm:inline">Importer</span>
                  </motion.button>
                )}

                <motion.button
                  onClick={() => setShowExportChoiceModal(true)}
                  disabled={isExporting}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-5 py-3 rounded-xl ${currentColors.button.primary} font-medium shadow-lg flex items-center space-x-2 disabled:opacity-50`}
                >
                  <Download className="size-5" />
                  <span className="hidden sm:inline">Exporter</span>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8"
          >
            {wilayas &&
              [
                {
                  label: "Total Wilayas",
                  value: totalWilayas,
                  icon: Globe2,
                },
                {
                  label: "Actives",
                  value: wilayas.filter((w) => w.isActive === true).length,
                  icon: CheckIcon,
                },
                {
                  label: "Désactivées",
                  value: wilayas.filter((w) => w.isActive === false).length,
                  icon: XCircleIcon,
                },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  whileHover="hover"
                  className={`${currentColors.card} ${currentColors.border} border rounded-2xl p-6`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p
                        className={`${currentColors.text.secondary} text-lg tracking-wider font-medium`}
                      >
                        {stat.label}
                      </p>
                      <p
                        className={`${currentColors.text.primary} text-2xl font-bold mt-1`}
                      >
                        {stat.value}
                      </p>
                    </div>
                    <div className="p-2 rounded-xl bg-[#B8912F]/10">
                      <stat.icon
                        className={`size-6 md:size-9 ${currentColors.text.accent}`}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
          </motion.div>

          {/* Filters and Search */}
          <motion.div
            variants={itemVariants}
            className={`${currentColors.card} ${currentColors.border} border rounded-2xl p-6 shadow-lg mb-8`}
          >
            <div className="flex flex-col lg:flex-row items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <button
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full focus:outline-none hover:cursor-pointer transition-colors"
                  aria-label="Search"
                  onClick={() => setSearch(true)}
                >
                  <Search
                    className={`w-5 h-5 ${currentColors.text.secondary}`}
                  />
                </button>
                <input
                  type="text"
                  placeholder="Rechercher une wilaya..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-[500px] md:w-[400px] pl-10 pr-4 py-3 rounded-xl ${currentColors.input} border focus:ring-2 focus:ring-opacity-50 transition-all duration-200`}
                />
                {searchTerm && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      setSearchTerm("");
                      setSearch(false);
                    }}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center transition-colors"
                    aria-label="Clear search"
                  >
                    <X
                      className={`size-5 ${currentColors.text.secondary}`}
                      aria-hidden="true"
                    />
                  </motion.button>
                )}
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-x-4 items-center justify-center">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className={`p-4 tracking-widest font-semibold rounded-xl ${currentColors.input} border focus:ring-2 focus:ring-opacity-50`}
                >
                  <option value="all">Tous les statuts</option>
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                </select>
              </div>
            </div>
          </motion.div>

          {/* Wilayas Table */}
          <motion.div
            variants={itemVariants}
            className={`${currentColors.card} ${currentColors.border} border rounded-2xl shadow-lg overflow-hidden`}
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead
                  className={`text-base tracking-wider ${
                    theme === "dark" ? "bg-[#0B2E59]/30" : "bg-[#0B2E59]/5"
                  } border-b ${currentColors.border}`}
                >
                  <tr>
                    <th
                      className={`px-6 py-4 text-left font-semibold ${currentColors.text.primary}`}
                    >
                      Code
                    </th>
                    <th
                      className={`px-6 py-4 text-left font-semibold ${currentColors.text.primary}`}
                    >
                      Wilaya
                    </th>
                    <th
                      className={`px-6 py-4 text-left font-semibold ${currentColors.text.primary}`}
                    >
                      Libellé (Arabe)
                    </th>
                    <th
                      className={`px-6 py-4 text-left font-semibold ${currentColors.text.primary}`}
                    >
                      Statut
                    </th>
                    <th
                      className={`px-6 py-4 text-right font-semibold ${currentColors.text.primary}`}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody
                  className={`divide-y ${
                    theme === "dark"
                      ? "divide-[#B8912F]/20"
                      : "divide-[#0B2E59]/10"
                  } border-y ${currentColors.border}`}
                >
                  <AnimatePresence>
                    {filteredWilayas &&
                      filteredWilayas.map((item, index) => {
                        const StatusIcon = getStatusIcon(item.isActive);

                        const actionButtons = [
                          ...(isAdmin
                            ? [
                                {
                                  icon: Edit3,
                                  title: "Modifier",
                                },
                                {
                                  icon: item.isActive ? BanIcon : CheckIcon,
                                  title: item.isActive
                                    ? "Désactiver"
                                    : "Activer",
                                },
                              ]
                            : []),
                          {
                            icon: ArrowRight,
                            title: "Communes",
                          },
                        ];

                        return (
                          <motion.tr
                            key={item.code}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            className={`${currentColors.hover} transition-all duration-200`}
                          >
                            {/* Code */}
                            <td className="px-6 py-4">
                              <span
                                className={`font-mono text-sm ${currentColors.text.secondary}`}
                              >
                                {item.code}
                              </span>
                            </td>

                            {/* Libelle */}
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-3">
                                <div className="p-2 rounded-lg bg-[#0B2E59]/10">
                                  <Globe2
                                    className={`w-4 h-4 ${currentColors.text.primary}`}
                                  />
                                </div>
                                <p
                                  className={`font-semibold ${currentColors.text.primary}`}
                                >
                                  {item.libelle}
                                </p>
                              </div>
                            </td>

                            {/* Libelle Arabe */}
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                <Languages
                                  className={`w-4 h-4 ${currentColors.text.accent}`}
                                />
                                <span
                                  dir="rtl"
                                  className={`font-medium ${currentColors.text.primary}`}
                                >
                                  {item.libelleAr}
                                </span>
                              </div>
                            </td>

                            {/* Status */}
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                <StatusIcon
                                  className={`w-5 h-5 ${
                                    item.isActive
                                      ? "text-emerald-500"
                                      : "text-red-500"
                                  }`}
                                />
                                <span
                                  className={`px-3 py-1 rounded-full text-base tracking-wider font-medium border ${
                                    currentColors.status[
                                      item.isActive ? "active" : "inactive"
                                    ]
                                  }`}
                                >
                                  {
                                    statusLabels[
                                      item.isActive ? "active" : "inactive"
                                    ]
                                  }
                                </span>
                              </div>
                            </td>

                            {/* Actions */}
                            <td className="px-6 py-4">
                              <div className="grid grid-cols-1 gap-y-2 justify-center items-center lg:flex lg:flex-row lg:justify-end lg:space-x-4">
                                {actionButtons.map((button, btnIndex) => (
                                  <motion.button
                                    key={btnIndex}
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    className={`p-2 rounded-lg flex items-center justify-center ${currentColors.button.secondary}`}
                                    title={button.title}
                                    onClick={async (e) => {
                                      e.stopPropagation();
                                      setSelectedWilaya(item);

                                      if (button.icon === Edit3) {
                                        setIsUpdated(false);
                                        setShowUpdateModal(true);
                                      } else if (
                                        button.icon === BanIcon ||
                                        button.icon === CheckIcon
                                      ) {
                                        await handleUpdateWilayaStatus(
                                          item.code,
                                          item.isActive
                                        );
                                      } else if (button.icon === ArrowRight) {
                                        router.push(
                                          `/dashboard/geographique/wilaya/${item.code}/communes`
                                        );
                                      }
                                    }}
                                  >
                                    <button.icon className="size-4 lg:size-5" />
                                  </motion.button>
                                ))}
                              </div>
                            </td>
                          </motion.tr>
                        );
                      })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div
              className={`px-6 py-4 border-t ${currentColors.border} flex items-center justify-between`}
            >
              <p className={`text-sm ${currentColors.text.secondary}`}>
                Affichage de{" "}
                <span className="font-medium">
                  {currentPage * wilayaPerPage + 1}
                </span>{" "}
                à{" "}
                <span className="font-medium">
                  {Math.min((currentPage + 1) * wilayaPerPage, totalWilayas)}
                </span>{" "}
                sur <span className="font-medium">{totalWilayas}</span>{" "}
                résultats
              </p>
              <div className="flex items-center space-x-2">
                {currentPage >= 1 && (
                  <motion.button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 0))
                    }
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-4 py-2 rounded-lg ${currentColors.button.secondary} text-sm`}
                  >
                    Précédent
                  </motion.button>
                )}
                <motion.span
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-4 py-2 rounded-lg ${currentColors.button.primary} text-sm`}
                >
                  {currentPage}
                </motion.span>
                {currentPage + 1 < totalPages && (
                  <motion.button
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-4 py-2 rounded-lg ${currentColors.button.secondary} text-sm`}
                  >
                    Suivant
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {showUpdateModal && (
        <UpdateWilayaModal
          isOpen={showUpdateModal}
          onClose={() => setShowUpdateModal(false)}
          wilaya={selectedWilaya}
          setIsUpdated={setIsUpdated}
        />
      )}

      {showCreateModal && (
        <CreateWilayaModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          setIsUpdated={setIsUpdated}
        />
      )}

      {showImportModal && (
        <ImportWilayaModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          setIsUpdated={setIsUpdated}
        />
      )}

      {showImportCommuneModal && (
        <ImportCommuneModal
          isOpen={showImportCommuneModal}
          onClose={() => setShowImportCommuneModal(false)}
          setIsUpdated={setIsUpdated}
        />
      )}

      {showImportChoiceModal && (
        <ImportChoiceModal
          isOpen={showImportChoiceModal}
          onClose={() => setShowImportChoiceModal(false)}
          onSelect={(type) => {
            if (type === "wilaya") {
              setShowImportModal(true);
            } else if (type === "commune") {
              setShowImportCommuneModal(true);
            }
          }}
        />
      )}

      {showExportChoiceModal && (
        <ExportChoiceModal
          isOpen={showExportChoiceModal}
          onClose={() => setShowExportChoiceModal(false)}
          onExportWilaya={handleExportBulk}
          onExportCommune={handleExportCommuneBulk}
        />
      )}
    </>
  );
};

export default WilayaSection;
