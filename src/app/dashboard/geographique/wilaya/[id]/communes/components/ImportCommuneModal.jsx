import config from "@/app/config/environment";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  PlusCircle,
  RefreshCcw,
  UploadCloud,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  createCommuneModalColors,
  modalVariants,
  overlayVariants,
} from "./communeStaticData";

const ImportCommuneModal = ({ isOpen, onClose, wilayaCode, setIsUpdated }) => {
  const theme = "light";
  const fileInputRef = useRef(null);

  const [mode, setMode] = useState("create");
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState(null);

  const currentColors = createCommuneModalColors[theme];

  const handleFileSelect = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const validExtensions = [".csv", ".xlsx", ".xls"];
    const isValid = validExtensions.some((ext) =>
      selected.name.toLowerCase().endsWith(ext)
    );
    if (!isValid) {
      setSubmitError(
        "Veuillez sélectionner un fichier CSV ou Excel (.csv, .xlsx, .xls)"
      );
      return;
    }

    setSubmitError("");
    setFile(selected);
  };

  const handleDragOver = (e) => e.preventDefault();

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      handleFileSelect({ target: { files: [dropped] } });
    }
  };

  const handleImport = async () => {
    if (!file) {
      setSubmitError("Veuillez sélectionner un fichier à importer");
      return;
    }

    setIsLoading(true);
    setSubmitError("");
    setResult(null);

    try {
      const updateIfExists = mode === "update";
      const formData = new FormData();
      formData.append("file", file);

      const url = wilayaCode ? `${config.apiUrl}/geographic/wilaya/${wilayaCode}/commune/bulk-import?updateIfExists=${updateIfExists}`
      : `${config.apiUrl}/geographic/commune/bulk-import?updateIfExists=${updateIfExists}`;

      const response = await fetch(url, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const data = await response.json();

      if (!data.success) {
        setSubmitError(data.message || "Erreur lors de l'importation");
        return;
      }

      setResult(data.data);

      if (data.data?.successCount > 0) {
        setIsUpdated(true);
      }
    } catch (error) {
      console.error("Error importing commune:", error);
      setSubmitError("Erreur lors de l'importation du fichier");
    } finally {
      setIsLoading(false);
    }
  };

  const resetState = () => {
    setMode("create");
    setFile(null);
    setSubmitError("");
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleImportAnother = () => {
    setFile(null);
    setSubmitError("");
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={`fixed inset-0 z-50 ${currentColors.bg} flex items-center justify-center p-4`}
          onClick={handleClose}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`${currentColors.modal} ${currentColors.border} border rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`p-4 border-b ${currentColors.border}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 rounded-2xl bg-[#0B2E59]/10 border border-[#0B2E59]/20">
                    <UploadCloud className="w-6 h-6 text-[#0B2E59]" />
                  </div>
                  <div>
                    <h2
                      className={`text-xl font-bold tracking-wider ${currentColors.text.primary}`}
                    >
                      Importer des Communes
                    </h2>
                    <p
                      className={`text-base tracking-wide ${currentColors.text.secondary}`}
                    >
                      Fichier CSV ou Excel (toutes wilayas)
                    </p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleClose}
                  disabled={isLoading}
                  className={`p-2 rounded-lg ${currentColors.button.secondary} disabled:opacity-50`}
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* ==== Vue résultat (après import) ==== */}
              {result ? (
                <>
                  {/* Résumé */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-[#0B2E59]/20 bg-[#0B2E59]/5 p-4 text-center">
                      <p
                        className={`text-2xl font-bold ${currentColors.text.primary}`}
                      >
                        {result.totalRows}
                      </p>
                      <p
                        className={`text-xs tracking-wide ${currentColors.text.secondary}`}
                      >
                        Lignes lues
                      </p>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                      <p className="text-2xl font-bold text-emerald-700">
                        {result.successCount}
                      </p>
                      <p className="text-xs tracking-wide text-emerald-700">
                        Réussies
                      </p>
                    </div>
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
                      <p className="text-2xl font-bold text-red-700">
                        {result.errorCount}
                      </p>
                      <p className="text-xs tracking-wide text-red-700">
                        Erreurs
                      </p>
                    </div>
                  </div>

                  {/* Message global */}
                  {result.errorCount === 0 ? (
                    <div className="flex items-center space-x-3 p-4 rounded-xl border border-emerald-200 bg-emerald-50">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                      <p className="font-medium text-emerald-700">
                        Toutes les lignes ont été importées avec succès.
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3 p-4 rounded-xl border border-amber-200 bg-amber-50">
                      <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                      <p className="font-medium text-amber-800">
                        {result.successCount > 0
                          ? `${result.errorCount} ligne(s) sur ${result.totalRows} n'ont pas pu être importées.`
                          : "Aucune ligne n'a pu être importée."}
                      </p>
                    </div>
                  )}

                  {/* Liste des erreurs */}
                  {result.errors?.length > 0 && (
                    <div>
                      <p
                        className={`text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                      >
                        Détail des erreurs
                      </p>
                      <div className="border border-red-200 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-red-50 sticky top-0">
                            <tr>
                              <th className="px-3 py-2 text-left font-semibold text-red-800">
                                Ligne
                              </th>
                              <th className="px-3 py-2 text-left font-semibold text-red-800">
                                Code
                              </th>
                              <th className="px-3 py-2 text-left font-semibold text-red-800">
                                Erreur
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-red-100">
                            {result.errors.map((err, idx) => (
                              <tr key={idx} className="bg-white">
                                <td className="px-3 py-2 text-gray-700">
                                  {err.rowNumber}
                                </td>
                                <td className="px-3 py-2 font-mono text-gray-700">
                                  {err.identifier}
                                </td>
                                <td className="px-3 py-2 text-red-700 flex items-start space-x-1">
                                  <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                                  <span>{err.errorMessage}</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex justify-end space-x-4 pt-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleImportAnother}
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${currentColors.button.secondary}`}
                    >
                      Importer un autre fichier
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleClose}
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${currentColors.button.primary}`}
                    >
                      Fermer
                    </motion.button>
                  </div>
                </>
              ) : (
                <>
                  {/* ==== Vue formulaire (avant import) ==== */}

                  {/* Choix du mode */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-3 ${currentColors.text.primary}`}
                    >
                      Mode d'importation
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setMode("create")}
                        disabled={isLoading}
                        className={`flex flex-col items-center justify-center space-y-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                          mode === "create"
                            ? "border-[#0B2E59] bg-[#0B2E59]/5"
                            : "border-gray-200 hover:border-[#0B2E59]/30"
                        }`}
                      >
                        <PlusCircle
                          className={`w-6 h-6 ${
                            mode === "create"
                              ? "text-[#0B2E59]"
                              : "text-gray-400"
                          }`}
                        />
                        <span
                          className={`font-semibold ${
                            mode === "create"
                              ? "text-[#0B2E59]"
                              : "text-gray-500"
                          }`}
                        >
                          Créer
                        </span>
                        <span className="text-xs text-gray-500 text-center">
                          Ignore les communes dont le code existe déjà
                        </span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setMode("update")}
                        disabled={isLoading}
                        className={`flex flex-col items-center justify-center space-y-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                          mode === "update"
                            ? "border-[#B8912F] bg-[#B8912F]/10"
                            : "border-gray-200 hover:border-[#B8912F]/30"
                        }`}
                      >
                        <RefreshCcw
                          className={`w-6 h-6 ${
                            mode === "update"
                              ? "text-[#B8912F]"
                              : "text-gray-400"
                          }`}
                        />
                        <span
                          className={`font-semibold ${
                            mode === "update"
                              ? "text-[#B8912F]"
                              : "text-gray-500"
                          }`}
                        >
                          Mettre à jour
                        </span>
                        <span className="text-xs text-gray-500 text-center">
                          Écrase les communes dont le code existe déjà
                        </span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Zone de dépôt du fichier */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                    >
                      Fichier
                    </label>
                    <div
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 rounded-xl p-6 text-center cursor-pointer transition-all duration-200"
                    >
                      {file ? (
                        <div className="flex items-center justify-center space-x-2">
                          <FileSpreadsheet className="w-6 h-6 text-[#0B2E59]" />
                          <span
                            className={`font-medium ${currentColors.text.primary}`}
                          >
                            {file.name}
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <UploadCloud
                            className={`w-8 h-8 mx-auto ${currentColors.text.secondary}`}
                          />
                          <p
                            className={`text-sm font-medium ${currentColors.text.primary}`}
                          >
                            Glissez un fichier ou cliquez pour sélectionner
                          </p>
                          <p
                            className={`text-xs ${currentColors.text.secondary}`}
                          >
                            CSV, XLSX, XLS
                          </p>
                        </div>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={handleFileSelect}
                      className="hidden"
                      disabled={isLoading}
                    />
                  </div>

                  {/* Erreur */}
                  {submitError && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-4 rounded-xl bg-red-100 border border-red-200"
                    >
                      <div className="flex items-center space-x-3">
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                        <p className="font-medium text-red-600">
                          {submitError}
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Actions */}
                  <div className="flex justify-end space-x-4 pt-2">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleClose}
                      disabled={isLoading}
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${currentColors.button.secondary} disabled:opacity-50`}
                    >
                      Annuler
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleImport}
                      disabled={isLoading || !file}
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${currentColors.button.create} disabled:opacity-50 flex items-center justify-center space-x-2`}
                    >
                      {isLoading ? (
                        <svg
                          className="animate-spin h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                      ) : (
                        <UploadCloud className="w-5 h-5" />
                      )}
                      <span>
                        {isLoading
                          ? "Importation..."
                          : mode === "update"
                          ? "Importer (mettre à jour)"
                          : "Importer (créer)"}
                      </span>
                    </motion.button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ImportCommuneModal;
