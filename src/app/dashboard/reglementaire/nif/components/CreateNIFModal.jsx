import config from "@/app/config/environment";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle,
  ChevronRight,
  FileText,
  IdCard,
  Scale,
  Search,
  X,
} from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import {
  createNifModalColors,
  modalVariants,
  overlayVariants,
} from "./nifStaticData";
import SearchActiviteModal from "./SearchActiviteModal";
import SearchFormeJuridiqueModal from "./SearchFormeJuridiqueModal";

const createNifSchema = z.object({
  nif: z
    .string()
    .min(15, "Le NIF doit contenir entre 15 et 20 chiffres")
    .max(20, "Le NIF doit contenir entre 15 et 20 chiffres")
    .refine((value) => /^\d+$/.test(value), {
      message: "Le NIF doit contenir uniquement des chiffres",
    }),
  rc: z
    .string()
    .min(2, "Le RC doit contenir au moins 2 caractères")
    .max(50, "Le RC ne doit pas dépasser 50 caractères"),
  dateCreation: z.string().min(1, "La date de création est requise"),
  designation: z
    .string()
    .min(2, "La désignation doit contenir au moins 2 caractères")
    .max(150, "La désignation ne doit pas dépasser 150 caractères"),
  activityCode: z
    .string()
    .min(1, "Le code d'activité est requis")
    .max(20, "Le code d'activité ne doit pas dépasser 20 caractères"),
  formeJuridiqueCode: z
    .string()
    .min(1, "Le code de forme juridique est requis")
    .max(20, "Le code de forme juridique ne doit pas dépasser 20 caractères"),
});

const CreateNIFModal = ({ isOpen, onClose, setIsUpdated }) => {
  const theme = "light";

  const [nifData, setNifData] = useState({
    nif: "",
    rc: "",
    dateCreation: "",
    designation: "",
    activityCode: "",
    formeJuridiqueCode: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const [selectedActivity, setSelectedActivity] = useState(null);
  const [selectedFormeJuridique, setSelectedFormeJuridique] = useState(null);
  const [showActiviteSearch, setShowActiviteSearch] = useState(false);
  const [showFormeJuridiqueSearch, setShowFormeJuridiqueSearch] = useState(false);

  const currentColors = createNifModalColors[theme];

  const validateNif = () => {
    try {
      createNifSchema.parse(nifData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors = {};
        error.errors.forEach((err) => {
          const field = err.path[0];
          if (!formattedErrors[field]) {
            formattedErrors[field] = err.message;
          }
        });
        setErrors(formattedErrors);
      } else {
        console.error("Validation error:", error);
        setErrors({
          submit: "Une erreur inattendue s'est produite lors de la validation",
        });
      }
      return false;
    }
  };

  const createNif = async () => {
    try {
      const response = await fetch(`${config.apiUrl}/regulatory/nif`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          nif: nifData.nif,
          rc: nifData.rc,
          dateCreation: nifData.dateCreation,
          designation: nifData.designation,
          activityCode: nifData.activityCode,
          formeJuridiqueCode: nifData.formeJuridiqueCode,
        }),
      });

      if (response.status === 400) {
        const parsedErrorMessage = await response.json();
        setErrors({
          submit:
            parsedErrorMessage.message || "Erreur lors de la création du NIF",
        });
        return;
      }

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setIsUpdated(true);
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        setErrors({
          submit: data.message || "Erreur lors de la création du NIF",
        });
      }
    } catch (error) {
      console.error("Error creating NIF:", error);
      setErrors({ submit: "Erreur lors de la création du NIF" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateNif()) return;

    setIsLoading(true);
    try {
      await createNif();
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setNifData({
      nif: "",
      rc: "",
      dateCreation: "",
      designation: "",
      activityCode: "",
      formeJuridiqueCode: "",
    });
    setSelectedActivity(null);
    setSelectedFormeJuridique(null);
    setErrors({});
    onClose();
  };

  const getInputClassName = (field) => {
    let baseClass = `w-full pl-12 pr-4 py-3 rounded-xl ${currentColors.input} border focus:ring-2 focus:ring-opacity-50 transition-all duration-200`;

    if (errors[field]) {
      baseClass = baseClass.replace(
        currentColors.input,
        currentColors.inputError
      );
    } else if (nifData[field] && !errors[field]) {
      baseClass = baseClass.replace(
        currentColors.input,
        currentColors.inputSuccess
      );
    }

    return baseClass;
  };

  return (
    <>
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
            className={`${currentColors.modal} ${currentColors.border} border rounded-2xl shadow-2xl w-full max-w-lg max-h-[95vh] overflow-y-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`p-4 border-b ${currentColors.border}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 rounded-2xl bg-[#0B2E59]/10 border border-[#0B2E59]/20">
                    <IdCard className="w-6 h-6 text-[#0B2E59]" />
                  </div>
                  <div>
                    <h2
                      className={`text-xl font-bold tracking-wider ${currentColors.text.primary}`}
                    >
                      Créer un Nouveau NIF
                    </h2>
                    <p
                      className={`text-base tracking-wide ${currentColors.text.secondary}`}
                    >
                      Remplissez les informations ci-dessous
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

            {/* Success Message */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`p-4 mx-6 mt-6 rounded-xl ${
                    theme === "dark" ? "bg-emerald-900/40" : "bg-emerald-100"
                  } border ${
                    theme === "dark" ? "border-emerald-700" : "border-emerald-200"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <CheckCircle
                      className={`w-5 h-5 ${currentColors.text.success}`}
                    />
                    <p className={`font-medium ${currentColors.text.success}`}>
                      NIF créé avec succès !
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {!success && (
                <>
                  {/* NIF */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                      htmlFor="nif"
                    >
                      NIF
                    </label>
                    <div className="relative">
                      <IdCard
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        id="nif"
                        value={nifData.nif}
                        onChange={(e) => {
                          // Chiffres uniquement, 20 max, zéros à gauche conservés
                          const digitsOnly = e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 20);
                          setNifData((prev) => ({
                            ...prev,
                            nif: digitsOnly,
                          }));
                        }}
                        className={getInputClassName("nif")}
                        placeholder="Ex: 00031600112233400000"
                        maxLength={20}
                        disabled={isLoading}
                      />
                    </div>
                    {errors.nif && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.nif}</span>
                      </motion.p>
                    )}
                  </div>

                  {/* RC */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                      htmlFor="rc"
                    >
                      RC
                    </label>
                    <div className="relative">
                      <FileText
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      <input
                        type="text"
                        id="rc"
                        value={nifData.rc}
                        onChange={(e) =>
                          setNifData((prev) => ({
                            ...prev,
                            rc: e.target.value,
                          }))
                        }
                        className={getInputClassName("rc")}
                        placeholder="Ex: 16/00-0011223B16"
                        disabled={isLoading}
                      />
                    </div>
                    {errors.rc && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.rc}</span>
                      </motion.p>
                    )}
                  </div>

                  {/* Date de création */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                      htmlFor="dateCreation"
                    >
                      Date de création
                    </label>
                    <div className="relative">
                      <Calendar
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      <input
                        type="date"
                        id="dateCreation"
                        value={nifData.dateCreation}
                        onChange={(e) =>
                          setNifData((prev) => ({
                            ...prev,
                            dateCreation: e.target.value,
                          }))
                        }
                        className={getInputClassName("dateCreation")}
                        disabled={isLoading}
                      />
                    </div>
                    {errors.dateCreation && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.dateCreation}</span>
                      </motion.p>
                    )}
                  </div>

                  {/* Designation */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                      htmlFor="designation"
                    >
                      Désignation
                    </label>
                    <div className="relative">
                      <Building2
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      <input
                        type="text"
                        id="designation"
                        value={nifData.designation}
                        onChange={(e) =>
                          setNifData((prev) => ({
                            ...prev,
                            designation: e.target.value,
                          }))
                        }
                        className={getInputClassName("designation")}
                        placeholder="Ex: EURL COMMERCE DISTRIB"
                        disabled={isLoading}
                      />
                    </div>
                    {errors.designation && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.designation}</span>
                      </motion.p>
                    )}
                  </div>

                  {/* Activity Code (sélection via recherche) */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                    >
                      Activité
                    </label>
                    <button
                      type="button"
                      onClick={() => !isLoading && setShowActiviteSearch(true)}
                      disabled={isLoading}
                      className={`w-full flex items-center justify-between pl-12 pr-4 py-3 rounded-xl relative text-left ${getInputClassName(
                        "activityCode"
                      )} disabled:opacity-50`}
                    >
                      <Briefcase
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      {selectedActivity ? (
                        <span className="flex flex-col overflow-hidden">
                          <span
                            className={`font-medium truncate ${currentColors.text.primary}`}
                          >
                            {selectedActivity.libelle}
                          </span>
                          <span
                            className={`text-xs ${currentColors.text.secondary}`}
                          >
                            Code {selectedActivity.code}
                          </span>
                        </span>
                      ) : (
                        <span className="text-gray-400">
                          Rechercher une activité...
                        </span>
                      )}
                      <span className="flex items-center space-x-1 shrink-0 pl-2">
                        <Search
                          className={`w-4 h-4 ${currentColors.text.secondary}`}
                        />
                        <ChevronRight
                          className={`w-4 h-4 ${currentColors.text.secondary}`}
                        />
                      </span>
                    </button>
                    {errors.activityCode && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.activityCode}</span>
                      </motion.p>
                    )}
                  </div>

                  {/* Forme Juridique Code (sélection via recherche) */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                    >
                      Forme Juridique
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        !isLoading && setShowFormeJuridiqueSearch(true)
                      }
                      disabled={isLoading}
                      className={`w-full flex items-center justify-between pl-12 pr-4 py-3 rounded-xl relative text-left ${getInputClassName(
                        "formeJuridiqueCode"
                      )} disabled:opacity-50`}
                    >
                      <Scale
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      {selectedFormeJuridique ? (
                        <span className="flex flex-col overflow-hidden">
                          <span
                            className={`font-medium truncate ${currentColors.text.primary}`}
                          >
                            {selectedFormeJuridique.abreviation} —{" "}
                            {selectedFormeJuridique.libelle}
                          </span>
                          <span
                            className={`text-xs ${currentColors.text.secondary}`}
                          >
                            Code {selectedFormeJuridique.code}
                          </span>
                        </span>
                      ) : (
                        <span className="text-gray-400">
                          Rechercher une forme juridique...
                        </span>
                      )}
                      <span className="flex items-center space-x-1 shrink-0 pl-2">
                        <Search
                          className={`w-4 h-4 ${currentColors.text.secondary}`}
                        />
                        <ChevronRight
                          className={`w-4 h-4 ${currentColors.text.secondary}`}
                        />
                      </span>
                    </button>
                    {errors.formeJuridiqueCode && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.formeJuridiqueCode}</span>
                      </motion.p>
                    )}
                  </div>

                  {/* General Submission Error */}
                  {errors.submit && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className={`p-4 rounded-xl ${
                        theme === "dark" ? "bg-[#0B2E59]/30" : "bg-red-100"
                      } border ${
                        theme === "dark"
                          ? "border-[#B8912F]/30"
                          : "border-red-200"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <AlertCircle
                          className={`w-5 h-5 ${currentColors.text.error}`}
                        />
                        <p
                          className={`font-medium ${currentColors.text.error}`}
                        >
                          {errors.submit}
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-4 pt-4">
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
                      type="submit"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      disabled={isLoading}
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
                        <IdCard className="w-5 h-5" />
                      )}
                      <span>{isLoading ? "Création..." : "Créer le NIF"}</span>
                    </motion.button>
                  </div>
                </>
              )}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>

    {/* Sous-modal de recherche d'activité */}
    <SearchActiviteModal
      isOpen={showActiviteSearch}
      onClose={() => setShowActiviteSearch(false)}
      onSelect={(activity) => {
        setSelectedActivity(activity);
        setNifData((prev) => ({ ...prev, activityCode: activity.code }));
        setErrors((prev) => ({ ...prev, activityCode: undefined }));
      }}
    />

    {/* Sous-modal de recherche de forme juridique */}
    <SearchFormeJuridiqueModal
      isOpen={showFormeJuridiqueSearch}
      onClose={() => setShowFormeJuridiqueSearch(false)}
      onSelect={(legalForm) => {
        setSelectedFormeJuridique(legalForm);
        setNifData((prev) => ({
          ...prev,
          formeJuridiqueCode: legalForm.code,
        }));
        setErrors((prev) => ({ ...prev, formeJuridiqueCode: undefined }));
      }}
    />
    </>
  );
};

export default CreateNIFModal;