import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle, Landmark, Languages, X } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import config from "@/app/config/environment";
import {
  modalVariants,
  overlayVariants,
  updateCommuneModalColors,
} from "./communeStaticData";

const updateCommuneSchema = z.object({
  libelle: z
    .string()
    .min(2, "Le libellé doit contenir au moins 2 caractères")
    .max(100, "Le libellé ne doit pas dépasser 100 caractères")
    .optional()
    .or(z.literal("")),
  libelleAr: z
    .string()
    .min(2, "Le libellé en arabe doit contenir au moins 2 caractères")
    .max(100, "Le libellé en arabe ne doit pas dépasser 100 caractères")
    .optional()
    .or(z.literal("")),
});

const UpdateCommuneModal = ({
  isOpen,
  onClose,
  wilayaCode,
  commune,
  setIsUpdated,
}) => {
  const theme = "light";

  const [communeData, setCommuneData] = useState({
    libelle: commune?.libelle || "",
    libelleAr: commune?.libelleAr || "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const currentColors = updateCommuneModalColors[theme];

  const validateCommune = () => {
    try {
      updateCommuneSchema.parse(communeData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors = {};
        error.errors.forEach((err) => {
          const field = err.path[0];
          newErrors[field] = err.message;
        });
        setErrors(newErrors);
      } else {
        setErrors({ submit: "Une erreur inattendue s'est produite" });
      }
      return false;
    }
  };

  const updateCommune = async () => {
    try {
      const response = await fetch(
        `${config.apiUrl}/geographic/wilaya/${wilayaCode}/commune/${commune.code}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            libelle: communeData.libelle || commune.libelle,
            libelleAr: communeData.libelleAr || commune.libelleAr,
          }),
        }
      );

      if (response.status !== 200) {
        const parsedErrorMessage = await response.json();
        setErrors({
          submit:
            parsedErrorMessage.message ||
            "Erreur lors de la mise à jour de la commune",
        });
        return;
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
          submit: data.message || "Erreur lors de la mise à jour de la commune",
        });
        setSuccess(false);
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour de la commune:", error);
      setErrors({ submit: "Erreur lors de la mise à jour de la commune" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateCommune()) return;

    setIsLoading(true);
    try {
      await updateCommune();
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setErrors({});
    onClose();
  };

  const getInputClassName = (field) => {
    let baseClass = `w-full pl-12 pr-4 py-3 rounded-xl ${currentColors.input} border focus:ring-2 focus:ring-opacity-50 transition-all duration-200`;

    if (errors[field]) {
      baseClass = baseClass.replace(currentColors.input, currentColors.inputError);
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
                  <div className="p-3 rounded-2xl bg-[#B8912F]/10 border border-[#B8912F]/20">
                    <Landmark className="w-6 h-6 text-[#B8912F]" />
                  </div>
                  <div>
                    <h2
                      className={`text-xl font-bold tracking-wider ${currentColors.text.primary}`}
                    >
                      Modifier la Commune
                    </h2>
                    <p
                      className={`text-base tracking-wide ${currentColors.text.secondary}`}
                    >
                      {commune?.libelle} (Code {commune?.code})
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
                      Commune mise à jour avec succès !
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {!success && (
                <>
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
                        placeholder={commune?.libelle || "Ex: Alger Centre"}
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
                        placeholder={commune?.libelleAr || "مثال: الجزائر الوسطى"}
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
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${currentColors.button.primary} disabled:opacity-50 flex items-center justify-center space-x-2`}
                    >
                      {isLoading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                        />
                      ) : (
                        <Landmark className="w-5 h-5" />
                      )}
                      <span>
                        {isLoading ? "Mise à jour..." : "Mettre à jour"}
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

export default UpdateCommuneModal;