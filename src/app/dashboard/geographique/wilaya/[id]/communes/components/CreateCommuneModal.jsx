import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle, Hash, Landmark, Languages, X } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import config from "@/app/config/environment";
import {
  createCommuneModalColors,
  modalVariants,
  overlayVariants,
} from "./communeStaticData";

const createCommuneSchema = z.object({
  codeSuffix: z
    .string()
    .length(2, "Le code doit contenir exactement 2 chiffres (ex: 01)")
    .refine((value) => /^\d{2}$/.test(value), {
      message: "Le code doit contenir uniquement 2 chiffres (ex: 01)",
    }),
  libelle: z
    .string()
    .min(2, "Le libellé doit contenir au moins 2 caractères")
    .max(100, "Le libellé ne doit pas dépasser 100 caractères"),
  libelleAr: z
    .string()
    .min(2, "Le libellé en arabe doit contenir au moins 2 caractères")
    .max(100, "Le libellé en arabe ne doit pas dépasser 100 caractères"),
});

const CreateCommuneModal = ({ isOpen, onClose, wilayaCode, setIsUpdated }) => {
  const theme = "light";

  const [communeData, setCommuneData] = useState({
    codeSuffix: "",
    libelle: "",
    libelleAr: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const currentColors = createCommuneModalColors[theme];

  const validateCommune = () => {
    try {
      createCommuneSchema.parse(communeData);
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

  const createCommune = async () => {
    try {
      const fullCode = `${wilayaCode}${communeData.codeSuffix}`;

      const response = await fetch(
        `${config.apiUrl}/geographic/wilaya/${wilayaCode}/commune`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            code: fullCode,
            libelle: communeData.libelle,
            libelleAr: communeData.libelleAr,
          }),
        }
      );

      if (response.status === 400) {
        const parsedErrorMessage = await response.json();
        setErrors({
          submit:
            parsedErrorMessage.message ||
            "Erreur lors de la création de la commune",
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
          submit: data.message || "Erreur lors de la création de la commune",
        });
      }
    } catch (error) {
      console.error("Error creating commune:", error);
      setErrors({ submit: "Erreur lors de la création de la commune" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateCommune()) return;

    setIsLoading(true);
    try {
      await createCommune();
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setCommuneData({ codeSuffix: "", libelle: "", libelleAr: "" });
    setErrors({});
    onClose();
  };

  const getInputClassName = (field) => {
    let baseClass = `w-full pl-12 pr-4 py-3 rounded-xl ${currentColors.input} border focus:ring-2 focus:ring-opacity-50 transition-all duration-200`;

    if (errors[field]) {
      baseClass = baseClass.replace(currentColors.input, currentColors.inputError);
    } else if (communeData[field] && !errors[field]) {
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
                    <Landmark className="w-6 h-6 text-[#0B2E59]" />
                  </div>
                  <div>
                    <h2
                      className={`text-xl font-bold tracking-wider ${currentColors.text.primary}`}
                    >
                      Créer une Nouvelle Commune
                    </h2>
                    <p
                      className={`text-base tracking-wide ${currentColors.text.secondary}`}
                    >
                      Wilaya {wilayaCode}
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
                      Commune créée avec succès !
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {!success && (
                <>
                  {/* Code (préfixe wilaya fixe + suffixe) */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                      htmlFor="codeSuffix"
                    >
                      Code Commune
                    </label>
                    <div className="flex items-center space-x-2">
                      <div
                        className={`flex items-center justify-center px-4 py-3 rounded-xl border font-mono font-bold tracking-wider ${currentColors.text.primary} bg-[#0B2E59]/5 border-[#0B2E59]/20`}
                        title="Code de la wilaya (fixe)"
                      >
                        {wilayaCode}
                      </div>
                      <div className="relative flex-1">
                        <Hash
                          className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                        />
                        <input
                          type="text"
                          inputMode="numeric"
                          id="codeSuffix"
                          value={communeData.codeSuffix}
                          onChange={(e) => {
                            const digitsOnly = e.target.value
                              .replace(/\D/g, "")
                              .slice(0, 2);
                            setCommuneData((prev) => ({
                              ...prev,
                              codeSuffix: digitsOnly,
                            }));
                          }}
                          className={getInputClassName("codeSuffix")}
                          placeholder="Ex: 01"
                          maxLength={2}
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                    <p className={`text-xs mt-1 ${currentColors.text.secondary}`}>
                      Code final :{" "}
                      <span className="font-mono font-semibold">
                        {wilayaCode}
                        {communeData.codeSuffix || "••"}
                      </span>
                    </p>
                    {errors.codeSuffix && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.codeSuffix}</span>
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
                      <Landmark
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      <input
                        type="text"
                        id="libelle"
                        value={communeData.libelle}
                        onChange={(e) =>
                          setCommuneData((prev) => ({
                            ...prev,
                            libelle: e.target.value,
                          }))
                        }
                        className={getInputClassName("libelle")}
                        placeholder="Ex: Alger Centre"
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

                  {/* Libelle Arabe */}
                  <div>
                    <label
                      className={`block text-sm font-semibold tracking-wider mb-2 ${currentColors.text.primary}`}
                      htmlFor="libelleAr"
                    >
                      Libellé (Arabe)
                    </label>
                    <div className="relative">
                      <Languages
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.text.secondary}`}
                      />
                      <input
                        type="text"
                        id="libelleAr"
                        dir="rtl"
                        value={communeData.libelleAr}
                        onChange={(e) =>
                          setCommuneData((prev) => ({
                            ...prev,
                            libelleAr: e.target.value,
                          }))
                        }
                        className={getInputClassName("libelleAr")}
                        placeholder="مثال: الجزائر الوسطى"
                        disabled={isLoading}
                      />
                    </div>
                    {errors.libelleAr && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm mt-2 flex items-center space-x-1 ${currentColors.text.error}`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.libelleAr}</span>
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
                        <Landmark className="w-5 h-5" />
                      )}
                      <span>
                        {isLoading ? "Création..." : "Créer la commune"}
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

export default CreateCommuneModal;