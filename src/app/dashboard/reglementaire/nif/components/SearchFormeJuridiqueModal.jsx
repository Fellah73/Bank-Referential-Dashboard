import config from "@/app/config/environment";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Scale, Search, SearchX, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  createNifModalColors,
  modalVariants,
  overlayVariants,
} from "./nifStaticData";

const SearchFormeJuridiqueModal = ({ isOpen, onClose, onSelect }) => {
  const theme = "light";
  const currentColors = createNifModalColors[theme];

  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Réinitialise l'état à chaque ouverture du modal
  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
      setResults([]);
      setHasSearched(false);
    }
  }, [isOpen]);

  // Recherche avec un léger debounce
  useEffect(() => {
    if (!isOpen) return;
    if (searchTerm.trim().length < 2) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${config.apiUrl}/regulatory/legal-forms/search?searchTerm=${encodeURIComponent(
            searchTerm
          )}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
          }
        );
        const data = await response.json();
        if (data.success) {
          setResults(data.data.content || []);
        } else {
          setResults([]);
        }
      } catch (error) {
        console.error("Error searching legal forms:", error);
        setResults([]);
      } finally {
        setIsLoading(false);
        setHasSearched(true);
      }
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, isOpen]);

  const handleSelect = (legalForm) => {
    onSelect(legalForm);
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
          className={`fixed inset-0 z-[60] ${currentColors.bg} flex items-center justify-center p-4`}
          onClick={onClose}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`${currentColors.modal} ${currentColors.border} border rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`p-4 border-b ${currentColors.border}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 rounded-2xl bg-[#0B2E59]/10 border border-[#0B2E59]/20">
                    <Scale className="w-6 h-6 text-[#0B2E59]" />
                  </div>
                  <div>
                    <h2
                      className={`text-xl font-bold tracking-wider ${currentColors.text.primary}`}
                    >
                      Choisir une Forme Juridique
                    </h2>
                    <p
                      className={`text-base tracking-wide ${currentColors.text.secondary}`}
                    >
                      Recherchez par abréviation ou libellé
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

            {/* Search input */}
            <div className="p-4">
              <div className="relative">
                <Search
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                />
                <input
                  type="text"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Ex: SARL"
                  className={`w-full pl-12 pr-4 py-3 rounded-xl ${currentColors.input} border focus:ring-2 focus:ring-opacity-50 transition-all duration-200`}
                />
              </div>
            </div>

            {/* Résultats */}
            <div className="px-4 pb-4 overflow-y-auto flex-1">
              {isLoading && (
                <div
                  className={`flex items-center justify-center space-x-2 py-8 ${currentColors.text.secondary}`}
                >
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Recherche en cours...</span>
                </div>
              )}

              {!isLoading && searchTerm.trim().length < 2 && (
                <p
                  className={`text-center text-sm py-8 ${currentColors.text.secondary}`}
                >
                  Saisissez au moins 2 caractères pour rechercher
                </p>
              )}

              {!isLoading &&
                hasSearched &&
                searchTerm.trim().length >= 2 &&
                results.length === 0 && (
                  <div
                    className={`flex flex-col items-center justify-center space-y-2 py-8 ${currentColors.text.secondary}`}
                  >
                    <SearchX className="w-8 h-8" />
                    <p className="text-sm">Aucune forme juridique trouvée</p>
                  </div>
                )}

              {!isLoading && results.length > 0 && (
                <div className="space-y-2">
                  {results.map((legalForm) => (
                    <motion.button
                      key={legalForm.code}
                      type="button"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => handleSelect(legalForm)}
                      className={`w-full text-left p-4 rounded-xl border ${currentColors.border} hover:border-[#0B2E59]/40 hover:bg-[#0B2E59]/5 transition-all duration-200`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p
                            className={`font-semibold tracking-wider ${currentColors.text.primary}`}
                          >
                            {legalForm.abreviation}
                          </p>
                          <p
                            className={`text-sm mt-1 ${currentColors.text.secondary}`}
                          >
                            {legalForm.libelle}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 font-mono text-xs px-2 py-1 rounded-lg bg-[#0B2E59]/10 ${currentColors.text.primary}`}
                        >
                          {legalForm.code}
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SearchFormeJuridiqueModal;