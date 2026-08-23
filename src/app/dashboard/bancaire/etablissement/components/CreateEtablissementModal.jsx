import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Building2, CheckCircle, FileText, Hash, X } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import config from "@/app/config/environment";
import {
  createEtablissementModalColors,
  modalVariants,
  overlayVariants,
} from "./etablissementStaticData";

const createEtablissementSchema = z.object({
  code: z
    .string()
    .length(3, "Le code doit contenir exactement 3 chiffres (ex: 003)")
    .refine((value) => /^\d{3}$/.test(value), {
      message: "Le code doit contenir uniquement 3 chiffres (ex: 003)",
    }),
  abreviation: z
    .string()
    .min(2, "L'abréviation doit contenir au moins 2 caractères")
    .max(50, "L'abréviation ne doit pas dépasser 50 caractères"),
  libelle: z
    .string()
    .min(2, "Le libellé doit contenir au moins 2 caractères")
    .max(150, "Le libellé ne doit pas dépasser 150 caractères"),
});

const CreateEtablissementModal = ({ isOpen, onClose, setIsUpdated }) => {
  const theme = "light";

  const [etablissementData, setEtablissementData] = useState({
    code: "",
    abreviation: "",
    libelle: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const currentColors = createEtablissementModalColors[theme];

  const validateEtablissement = () => {
    try {
      createEtablissementSchema.parse(etablissementData);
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

  const createEtablissement = async () => {
    try {
      const response = await fetch(`${config.apiUrl}/banking/etablissement`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          code: etablissementData.code,
          abreviation: etablissementData.abreviation,
          libelle: etablissementData.libelle,
        }),
      });

      if (response.status === 400) {
        const parsedErrorMessage = await response.json();
        setErrors({
          submit:
            parsedErrorMessage.message ||
            "Erreur lors de la création de l'établissement",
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
          submit:
            data.message || "Erreur lors de la création de l'établissement",
        });
      }
    } catch (error) {
      console.error("Error creating etablissement:", error);
      setErrors({ submit: "Erreur lors de la création de l'établissement" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateEtablissement()) return;

    setIsLoading(true);
    try {
      await createEtablissement();
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setEtablissementData({ code: "", abreviation: "", libelle: "" });
    setErrors({});
    onClose();
  };

  const getInputClassName = (field) => {
    let baseClass = `w-full pl-12 pr-4 py-3 rounded-xl ${currentColors.input} border focus:ring-2 focus:ring-opacity-50 transition-all duration-200`;

    if (errors[field]) {
      baseClass = baseClass.replace(currentColors.input, currentColors.inputError);
    } else if (etablissementData[field] && !errors[field]) {
      baseClass = baseClass.replace(
        currentColors.input,
        currentColors.inputSuccess
      );
    }

    return baseClass;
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
            className={`${currentColors.modal} ${currentColors.border} border rounded-2xl shadow-2xl w-full max-w-lg max-h-[95vh] overflow-y-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`p-4 border-b ${currentColors.border}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 rounded-2xl bg-[#0B2E59]/10 border border-[#0B2E59]/20">
                    <Building2 className="w-6 h-6 text-[#0B2E59]" />
                  </div>
                  <div>
                    <h2
                      className={`text-xl font-bold tracking-wider ${currentColors.text.primary}`}
                    >
                      Créer un Nouvel Établissement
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
                      Établissement créé avec succès !
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {!success && (
                <>
                  {/* Code */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                      htmlFor="code"
                    >
                      Code
                    </label>
                    <div className="relative">
                      <Hash
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        id="code"
                        value={etablissementData.code}
                        onChange={(e) => {
                          // Chiffres uniquement, 3 max, zéros à gauche conservés
                          const digitsOnly = e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 3);
                          setEtablissementData((prev) => ({
                            ...prev,
                            code: digitsOnly,
                          }));
                        }}
                        className={getInputClassName("code")}
                        placeholder="Ex: 003"
                        maxLength={3}
                        disabled={isLoading}
                      />
                    </div>
                    {errors.code && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.code}</span>
                      </motion.p>
                    )}
                  </div>

                  {/* Abreviation */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                      htmlFor="abreviation"
                    >
                      Abréviation
                    </label>
                    <div className="relative">
                      <Building2
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      <input
                        type="text"
                        id="abreviation"
                        value={etablissementData.abreviation}
                        onChange={(e) =>
                          setEtablissementData((prev) => ({
                            ...prev,
                            abreviation: e.target.value,
                          }))
                        }
                        className={getInputClassName("abreviation")}
                        placeholder="Ex: BADR"
                        disabled={isLoading}
                      />
                    </div>
                    {errors.abreviation && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.abreviation}</span>
                      </motion.p>
                    )}
                  </div>

                  {/* Libelle */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                      htmlFor="libelle"
                    >
                      Libellé
                    </label>
                    <div className="relative">
                      <FileText
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      <input
                        type="text"
                        id="libelle"
                        value={etablissementData.libelle}
                        onChange={(e) =>
                          setEtablissementData((prev) => ({
                            ...prev,
                            libelle: e.target.value,
                          }))
                        }
                        className={getInputClassName("libelle")}
                        placeholder="Ex: Banque de l'Agriculture et du Développement Rural"
                        disabled={isLoading}
                      />
                    </div>
                    {errors.libelle && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.libelle}</span>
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
                        theme === "dark" ? "border-[#B8912F]/30" : "border-red-200"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <AlertCircle
                          className={`w-5 h-5 ${currentColors.text.error}`}
                        />
                        <p className={`font-medium ${currentColors.text.error}`}>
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
                        <Building2 className="w-5 h-5" />
                      )}
                      <span>
                        {isLoading ? "Création..." : "Créer l'établissement"}
                      </span>
                    </motion.button>
                  </div>
                </>
              )}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateEtablissementModal;