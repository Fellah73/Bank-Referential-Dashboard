import { AnimatePresence, motion } from "framer-motion";
import { Building2, Landmark, Upload, X } from "lucide-react";
import {
  modalVariants,
  overlayVariants,
  updateEtablissementModalColors,
} from "./etablissementStaticData";

const ImportChoiceModal = ({ isOpen, onClose, onSelect }) => {
  const theme = "light";
  const currentColors = updateEtablissementModalColors[theme];

  const options = [
    {
      type: "etablissement",
      icon: Landmark,
      title: "Établissement",
      description: "Importer une liste d'établissements",
      accent: "#0B2E59",
    },
    {
      type: "agence",
      icon: Building2,
      title: "Agence",
      description: "Importer une liste d'agences",
      accent: "#B8912F",
    },
  ];

  const handleSelect = (type) => {
    onSelect(type);
    onClose();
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
          onClick={onClose}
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
                    <Upload className="w-6 h-6 text-[#0B2E59]" />
                  </div>
                  <div>
                    <h2
                      className={`text-xl font-bold tracking-wider ${currentColors.text.primary}`}
                    >
                      Importer des données
                    </h2>
                    <p
                      className={`text-base tracking-wide ${currentColors.text.secondary}`}
                    >
                      Que souhaitez-vous importer ?
                    </p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className={`p-2 rounded-lg ${currentColors.button.secondary}`}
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
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleSelect(option.type)}
                  className={`flex flex-col items-center text-center space-y-3 p-6 rounded-2xl border ${currentColors.border} transition-all duration-200`}
                >
                  <div
                    className="p-4 rounded-2xl"
                    style={{
                      backgroundColor: `${option.accent}1A`,
                      border: `1px solid ${option.accent}33`,
                    }}
                  >
                    <option.icon
                      className="w-7 h-7"
                      style={{ color: option.accent }}
                    />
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
                      {option.description}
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

export default ImportChoiceModal;