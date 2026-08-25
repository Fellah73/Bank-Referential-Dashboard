import config from "@/app/config/environment";
import { useUser } from "@/app/contexts/UserContext";
import { AnimatePresence, motion } from "framer-motion";
import {
  BanIcon,
  Briefcase,
  CheckIcon,
  Download,
  Edit3,
  IdCard,
  Plus,
  Scale,
  Search,
  Upload,
  X,
  XCircleIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import CreateNIFModal from "./CreateNIFModal";
import ImportNIFModal from "./ImportNIFModal";
import UpdateNIFModal from "./UpdateNIFModal";
import {
  containerVariants,
  getStatusIcon,
  itemVariants,
  nifSectionColors,
  statusLabels,
} from "./nifStaticData";

const NIFSection = () => {
  const theme = "light";
  const { user } = useUser();
  const isAdmin = user?.role === "ADMIN";
  const [isExporting, setIsExporting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [nifPerPage, setNifPerPage] = useState(8);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalNifs, setTotalNifs] = useState(0);
  const [nifs, setNifs] = useState(null);
  const [filteredNifs, setFilteredNifs] = useState(null);
  const [searchedNifs, setSearchedNifs] = useState(null);
  const [search, setSearch] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedNif, setSelectedNif] = useState(null);
  const [isUpdated, setIsUpdated] = useState(true);

  const currentColors = nifSectionColors[theme];

  useEffect(() => {
    const fetchNifs = async () => {
      try {
        const response = await fetch(
          `${config.apiUrl}/regulatory/nif?size=${nifPerPage}&page=${currentPage}`,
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
          console.error("Error fetching NIF:", result.message);
        } else {
          setNifs(result.data.content);
          setFilteredNifs(result.data.content);
          setTotalNifs(result.data.totalElements);
          setTotalPages(result.data.totalPages);
          if (isUpdated === true) {
            setIsUpdated(false);
          }
        }
      } catch (error) {
        console.error("Error fetching NIF:", error);
      }
    };
    fetchNifs();
  }, [currentPage, isUpdated]);

  useEffect(() => {
    if (!nifs) return;
    if (searchTerm !== "" && searchTerm.length < 2) return;
    const source = search ? searchedNifs : nifs;
    if (!source) return;
    if (selectedStatus === "all") {
      setFilteredNifs(source);
    } else {
      const filtered = source.filter(
        (n) => n.isActive === (selectedStatus === "active")
      );
      setFilteredNifs(filtered);
    }
  }, [nifs, selectedStatus, searchTerm, search, searchedNifs]);

  useEffect(() => {
    if (!nifs) return;
    if (!search) return;
    const searchLower = searchTerm.toLowerCase();
    if (searchLower.length < 2) return;
    setSelectedStatus("all");

    const searchNifs = async () => {
      try {
        const response = await fetch(
          `${config.apiUrl}/regulatory/nif/search?searchTerm=${searchTerm}`,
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
          console.error("Error searching NIF:", result.message);
        } else {
          setSearchedNifs(result.data.content);
          setFilteredNifs(result.data.content);
        }
      } catch (error) {
        console.error("Error searching NIF:", error);
      }
    };
    searchNifs();
  }, [nifs, searchTerm, search]);

  const handleUpdateNifStatus = async (code, isActive) => {
    try {
      const response = await fetch(
        `${config.apiUrl}/regulatory/nif/${code}/status`,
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
        console.error("Error updating NIF status:", data.message);
      } else {
        setNifs((prev) =>
          prev.map((n) => (n.nif === code ? { ...n, isActive: !isActive } : n))
        );
        setFilteredNifs((prev) =>
          prev.map((n) => (n.nif === code ? { ...n, isActive: !isActive } : n))
        );
      }
    } catch (error) {
      console.error("Error updating NIF status:", error);
    }
  };

  const handleExportBulk = async () => {
    setIsExporting(true);
    try {
      const response = await fetch(
        `${config.apiUrl}/regulatory/nif/bulk-export`,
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
      link.download = "nif_export.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting NIF:", error);
    } finally {
      setIsExporting(false);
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
                  <IdCard
                    className={`size-8 md:size-12 ${currentColors.text.accent}`}
                  />
                </div>
                <div>
                  <h1
                    className={`text-3xl font-bold tracking-wider ${currentColors.text.primary}`}
                  >
                    Gestion des NIF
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
                    <span>Nouveau NIF</span>
                  </motion.button>
                )}

                {isAdmin && (
                  <motion.button
                    onClick={() => setShowImportModal(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-5 py-3 rounded-xl ${currentColors.button.secondary} font-medium shadow-lg flex items-center space-x-2`}
                  >
                    <Upload className="size-5" />
                    <span className="hidden sm:inline">Importer</span>
                  </motion.button>
                )}

                <motion.button
                  onClick={handleExportBulk}
                  disabled={isExporting}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-5 py-3 rounded-xl ${currentColors.button.primary} font-medium shadow-lg flex items-center space-x-2 disabled:opacity-50`}
                >
                  <Download className="size-5" />
                  <span className="hidden sm:inline">
                    {isExporting ? "Export..." : "Exporter"}
                  </span>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8"
          >
            {nifs &&
              [
                {
                  label: "Total NIF",
                  value: totalNifs,
                  icon: IdCard,
                },
                {
                  label: "Actifs",
                  value: nifs.filter((n) => n.isActive === true).length,
                  icon: CheckIcon,
                },
                {
                  label: "Désactivés",
                  value: nifs.filter((n) => n.isActive === false).length,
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
                  placeholder="Rechercher un NIF..."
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

          {/* NIF Table */}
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
                      NIF
                    </th>
                    <th
                      className={`px-6 py-4 text-left font-semibold ${currentColors.text.primary}`}
                    >
                      RC
                    </th>
                    <th
                      className={`px-6 py-4 text-left font-semibold ${currentColors.text.primary}`}
                    >
                      Date de création
                    </th>
                    <th
                      className={`px-6 py-4 text-left font-semibold ${currentColors.text.primary}`}
                    >
                      Désignation
                    </th>
                    <th
                      className={`px-6 py-4 text-left font-semibold ${currentColors.text.primary}`}
                    >
                      Activité
                    </th>
                    <th
                      className={`px-6 py-4 text-left font-semibold ${currentColors.text.primary}`}
                    >
                      Forme Juridique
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
                    {filteredNifs &&
                      filteredNifs.map((item, index) => {
                        const StatusIcon = getStatusIcon(item.isActive);

                        const actionButtons = [
                          ...(isAdmin
                            ? [
                                { icon: Edit3, title: "Modifier" },
                                {
                                  icon: item.isActive ? BanIcon : CheckIcon,
                                  title: item.isActive
                                    ? "Désactiver"
                                    : "Activer",
                                },
                              ]
                            : []),
                        ];

                        return (
                          <motion.tr
                            key={item.nif}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            className={`${currentColors.hover} transition-all duration-200`}
                          >
                            {/* NIF */}
                            <td className="px-6 py-4">
                              <span
                                className={`font-mono text-sm ${currentColors.text.secondary}`}
                              >
                                {item.nif}
                              </span>
                            </td>

                            {/* RC */}
                            <td className="px-6 py-4">
                              <span
                                className={`font-mono text-sm ${currentColors.text.primary}`}
                              >
                                {item.rc}
                              </span>
                            </td>

                            {/* Date de création */}
                            <td className="px-6 py-4">
                              <span
                                className={`text-sm ${currentColors.text.secondary}`}
                              >
                                {item.dateCreation}
                              </span>
                            </td>

                            {/* Designation */}
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-3">
                                <div className="p-2 rounded-lg bg-[#0B2E59]/10">
                                  <IdCard
                                    className={`w-4 h-4 ${currentColors.text.primary}`}
                                  />
                                </div>
                                <p
                                  className={`font-semibold ${currentColors.text.primary}`}
                                >
                                  {item.designation}
                                </p>
                              </div>
                            </td>

                            {/* Activity libelle */}
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                <Briefcase
                                  className={`w-4 h-4 ${currentColors.text.accent}`}
                                />
                                <span
                                  className={`font-medium ${currentColors.text.primary}`}
                                >
                                  {item.activity?.libelle}
                                </span>
                              </div>
                            </td>

                            {/* FormeJuridique abreviation */}
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                <Scale
                                  className={`w-4 h-4 ${currentColors.text.accent}`}
                                />
                                <span
                                  className={`font-medium tracking-wider ${currentColors.text.primary}`}
                                >
                                  {item.formeJuridique?.abreviation}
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
                                      setSelectedNif(item);

                                      if (button.icon === Edit3) {
                                        setIsUpdated(false);
                                        setShowUpdateModal(true);
                                      } else if (
                                        button.icon === BanIcon ||
                                        button.icon === CheckIcon
                                      ) {
                                        await handleUpdateNifStatus(
                                          item.nif,
                                          item.isActive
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
                  {currentPage * nifPerPage + 1}
                </span>{" "}
                à{" "}
                <span className="font-medium">
                  {Math.min((currentPage + 1) * nifPerPage, totalNifs)}
                </span>{" "}
                sur <span className="font-medium">{totalNifs}</span> résultats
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
        <UpdateNIFModal
          isOpen={showUpdateModal}
          onClose={() => setShowUpdateModal(false)}
          nif={selectedNif}
          setIsUpdated={setIsUpdated}
        />
      )}

      {showCreateModal && (
        <CreateNIFModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          setIsUpdated={setIsUpdated}
        />
      )}

      {showImportModal && (
        <ImportNIFModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          setIsUpdated={setIsUpdated}
        />
      )}
    </>
  );
};

export default NIFSection;
