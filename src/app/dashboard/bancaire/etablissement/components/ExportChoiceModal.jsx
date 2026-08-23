import { AnimatePresence, motion } from "framer-motion";
import { Building2, Download, Landmark, X } from "lucide-react";
import { useState } from "react";
import {
  modalVariants,
  overlayVariants,
  updateEtablissementModalColors,
} from "./etablissementStaticData";

const ExportChoiceModal = ({
  isOpen,
  onClose,
  onExportEtablissement,
  onExportAgence,
}) => {
  const theme = "light";
  const currentColors = updateEtablissementModalColors[theme];
  const [loadingType, setLoadingType] = useState(null);

  const options = [
    {
      type: "etablissement",
      icon: Landmark,
      title: "Établissement",
      description: "Exporter la liste des établissements",
      accent: "#0B2E59",
      action: onExportEtablissement,
    },
    {
      type: "agence",
      icon: Building2,
      title: "Agence",
      description: "Exporter la liste des agences",
      accent: "#B8912F",
      action: onExportAgence,
    },
  ];

  const handleExport = async (option) => {
    if (loadingType) return;
    setLoadingType(option.type);
    try {
      await option.action();
    } finally {
      setLoadingType(null);
      onClose();
    }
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
          onClick={() => !loadingType && onClose()}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`${currentColors.modal} ${currentColors.border} border rounded-2xl shadow-2xl w-full max-w-lg`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`p-4 border-b ${currentColors.border}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 rounded-2xl bg-[#0B2E59]/10 border border-[#0B2E59]/20">
                    <Download className="w-6 h-6 text-[#0B2E59]" />
                  </div>
                  <div>
                    <h2
                      className={`text-xl font-bold tracking-wider ${currentColors.text.primary}`}
                    >
                      Exporter des données
                    </h2>
                    <p
                      className={`text-base tracking-wide ${currentColors.text.secondary}`}
                    >
                      Que souhaitez-vous exporter ?
                    </p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  disabled={!!loadingType}
                  className={`p-2 rounded-lg ${currentColors.button.secondary} disabled:opacity-50`}
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Options */}
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {options.map((option) => (
                <motion.button
                  key={option.type}
                  type="button"
                  whileHover={{ scale: loadingType ? 1 : 1.03 }}
                  whileTap={{ scale: loadingType ? 1 : 0.97 }}
                  onClick={() => handleExport(option)}
                  disabled={!!loadingType}
                  className={`flex flex-col items-center text-center space-y-3 p-6 rounded-2xl border ${currentColors.border} transition-all duration-200 disabled:opacity-50`}
                >
                  <div
                    className="p-4 rounded-2xl"
                    style={{
                      backgroundColor: `${option.accent}1A`,
                      border: `1px solid ${option.accent}33`,
                    }}
                  >
                    {loadingType === option.type ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-7 h-7 border-2 rounded-full"
                        style={{
                          borderColor: option.accent,
                          borderTopColor: "transparent",
                        }}
                      />
                    ) : (
                      <option.icon
                        className="w-7 h-7"
                        style={{ color: option.accent }}
                      />
                    )}
                  </div>
                  <div>
                    <p
                      className={`font-semibold tracking-wider ${currentColors.text.primary}`}
                    >
                      {option.title}
                    </p>
                    <p
                      className={`text-sm mt-1 ${currentColors.text.secondary}`}
                    >
                      {loadingType === option.type
                        ? "Export en cours..."
                        : option.description}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ExportChoiceModal;