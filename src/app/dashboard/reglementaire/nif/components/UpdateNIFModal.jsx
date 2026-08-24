import config from "@/app/config/environment";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Briefcase,
  Building2,
  CheckCircle,
  ChevronRight,
  FileText,
  IdCard,
  Scale,
  Search,
  X
} from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import {
  modalVariants,
  overlayVariants,
  updateNifModalColors,
} from "./nifStaticData";
import SearchActiviteModal from "./SearchActiviteModal";
import SearchFormeJuridiqueModal from "./SearchFormeJuridiqueModal";

const updateNifSchema = z.object({
  rc: z
    .string()
    .min(2, "Le RC doit contenir au moins 2 caractères")
    .max(50, "Le RC ne doit pas dépasser 50 caractères")
    .optional()
    .or(z.literal("")),
  designation: z
    .string()
    .min(2, "La désignation doit contenir au moins 2 caractères")
    .max(150, "La désignation ne doit pas dépasser 150 caractères")
    .optional()
    .or(z.literal("")),
  activityCode: z
    .string()
    .max(20, "Le code d'activité ne doit pas dépasser 20 caractères")
    .optional()
    .or(z.literal("")),
  formeJuridiqueCode: z
    .string()
    .max(20, "Le code de forme juridique ne doit pas dépasser 20 caractères")
    .optional()
    .or(z.literal("")),
});

const UpdateNIFModal = ({ isOpen, onClose, nif, setIsUpdated }) => {
  const theme = "light";

  const [nifData, setNifData] = useState({
    rc: nif?.rc || "",
    dateCreation: nif?.dateCreation || "",
    designation: nif?.designation || "",
    activityCode: nif?.activity?.code || "",
    formeJuridiqueCode: nif?.formeJuridique?.code || "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const [selectedActivity, setSelectedActivity] = useState(
    nif?.activity || null
  );
  const [selectedFormeJuridique, setSelectedFormeJuridique] = useState(
    nif?.formeJuridique || null
  );
  const [showActiviteSearch, setShowActiviteSearch] = useState(false);
  const [showFormeJuridiqueSearch, setShowFormeJuridiqueSearch] = useState(false);

  const currentColors = updateNifModalColors[theme];

  const validateNif = () => {
    try {
      updateNifSchema.parse(nifData);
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

  const updateNif = async () => {
    try {
      const response = await fetch(
        `${config.apiUrl}/regulatory/nif/${nif.nif}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            rc: nifData.rc || nif.rc,
            designation: nifData.designation || nif.designation,
            activityCode: nifData.activityCode || nif.activity?.code,
            formeJuridiqueCode:
              nifData.formeJuridiqueCode || nif.formeJuridique?.code,
          }),
        }
      );

      if (response.status !== 200) {
        const parsedErrorMessage = await response.json();
        setErrors({
          submit:
            parsedErrorMessage.message ||
            "Erreur lors de la mise à jour du NIF",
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
          submit: data.message || "Erreur lors de la mise à jour du NIF",
        });
        setSuccess(false);
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour du NIF:", error);
      setErrors({ submit: "Erreur lors de la mise à jour du NIF" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateNif()) return;

    setIsLoading(true);
    try {
      await updateNif();
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setErrors({});
    setSelectedActivity(nif?.activity || null);
    setSelectedFormeJuridique(nif?.formeJuridique || null);
    onClose();
  };

  const getInputClassName = (field) => {
    let baseClass = `w-full pl-12 pr-4 py-3 rounded-xl ${currentColors.input} border focus:ring-2 focus:ring-opacity-50 transition-all duration-200`;

    if (errors[field]) {
      baseClass = baseClass.replace(
        currentColors.input,
        currentColors.inputError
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
                  <div className="p-3 rounded-2xl bg-[#B8912F]/10 border border-[#B8912F]/20">
                    <IdCard className="w-6 h-6 text-[#B8912F]" />
                  </div>
                  <div>
                    <h2
                      className={`text-xl font-bold tracking-wider ${currentColors.text.primary}`}
                    >
                      Modifier le NIF
                    </h2>
                    <p
                      className={`text-base tracking-wide ${currentColors.text.secondary}`}
                    >
                      {nif?.designation} (NIF {nif?.nif})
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
                      NIF mis à jour avec succès !
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {!success && (
                <>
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
                        placeholder={nif?.rc || "Ex: 16/00-0011223B16"}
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
                        placeholder={nif?.designation || "Ex: EURL COMMERCE DISTRIB"}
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
                        <IdCard className="w-5 h-5" />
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

export default UpdateNIFModal;