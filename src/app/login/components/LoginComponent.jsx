"use client";

import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import config from "@/app/config/environment";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "L'adresse e-mail est obligatoire")
    .email("Adresse e-mail invalide")
    .refine(
      (val) => val.endsWith("@bank-of-algeria.dz"),
      "L'adresse e-mail doit se terminer par @bank-of-algeria.dz"
    ),
  password: z
    .string()
    .min(1, "Le mot de passe est obligatoire")
    .min(6, "Le mot de passe doit contenir au moins 6 caractères"),
});

export default function LoginComponent() {
  const router = useRouter();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = () => {
    try {
      loginSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors = {};
        const issues = error.issues ?? error.errors ?? [];
        issues.forEach((err) => {
          const field = err.path[0];
          if (field && !formattedErrors[field]) {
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

  const loginRequest = async () => {
    try {
      const response = await fetch(`${config.apiUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      if (!response.ok) {
        // convert to json if possible
        let errorDetailJson;
        try {
          errorDetailJson = JSON.parse(await response.text());
        } catch {
          errorDetailJson = { message: "Identifiants incorrects" };
        }
        setErrors((prev) => ({
          ...prev,
          submit: errorDetailJson.message || "Identifiants incorrects",
        }));
        return;
      }

      const data = await response.json();

      if (!data.success) {
        console.error("Login failed:", data);
        setErrors((prev) => ({
          ...prev,
          submit: data.message || "Identifiants incorrects",
        }));
        return;
      } else {
        setErrors({});
        router.push("/dashboard/geographique/pays");
      }
    } catch (error) {
      console.error("Login error:", error);
      setErrors({
        submit: error.message || "Une erreur est survenue. Veuillez réessayer.",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      await loginRequest();
    } catch (error) {
      console.error("Login error:", error);
      setErrors({
        submit: error.message || "Une erreur est survenue. Veuillez réessayer.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl px-4 sm:px-0">
      {/* Card */}
      <div className="bg-white h-[670px] rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="px-8 sm:px-14 py-6 sm:py-5">
          {/* Logo + Titre */}
          <div className="flex flex-col items-center mb-10 gap-4">
            <Image
              src="/auth/logo.png"
              alt="Banque d'Algérie"
              width={96}
              height={96}
            />
            <div className="text-center mt-1">
              <h1 className="text-blue-950 font-bold text-xl sm:text-2xl tracking-wider leading-snug">
                Plate-forme de gestion des référentiels
              </h1>
              <p className="text-gray-700 text-[20px] sm:text-xl mt-2 tracking-widest leading-relaxed">
                Système centralisé des <br />
                <span className="whitespace-nowrap">données géographiques</span>
                <br />
                <span className="whitespace-nowrap">
                  {" "}
                  bancaires et réglementaires,
                </span>
              </p>
            </div>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-base font-semibold text-gray-600 mb-2 tracking-wider">
                Adresse e-mail
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400 pointer-events-none">
                  <Mail className="h-5 w-5" />
                </span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="exemple@bank-of-algeria.dz"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full rounded-xl border py-4 pl-12 pr-5 text-base text-gray-800 placeholder-slate-400 tracking-wide outline-none transition-all
                    focus:ring-2 focus:ring-[#0066CC]/30 focus:border-[#0066CC]
                    ${
                      errors.email
                        ? "border-red-400 bg-red-50 focus:ring-red-200 focus:border-red-400"
                        : "border-gray-200 bg-gray-50"
                    }`}
                />
              </div>
              {errors.email && (
                <p className="mt-2 flex items-center gap-2 text-sm tracking-wide text-red-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-base font-bold text-gray-600 mb-2 tracking-wider">
                Mot de passe
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400 pointer-events-none">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full rounded-xl border py-4 pl-12 pr-14 text-base text-gray-800 placeholder-gray-400 tracking-widest outline-none transition-all
                    focus:ring-2 focus:ring-[#0066CC]/30 focus:border-[#0066CC]
                    ${
                      errors.password
                        ? "border-red-400 bg-red-50 focus:ring-red-200 focus:border-red-400"
                        : "border-gray-200 bg-gray-50"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-[#0066CC] transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 flex items-center gap-2 text-sm tracking-wide text-red-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {errors.password}
                </p>
              )}
            </div>

            {/* Bouton */}
            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full rounded-xl bg-blue-900 py-4 text-base font-bold tracking-widest text-white uppercase
                shadow-md shadow-[#0066CC]/25 transition-all duration-200
                hover:bg-blue-950 hover:shadow-lg hover:shadow-[#0066CC]/30
                active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed
                flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Connexion en cours…
                </>
              ) : (
                "Se connecter"
              )}
            </button>

            {/* Erreur globale */}
            {errors.submit && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-base text-red-700 tracking-wide">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                <span>{errors.submit}</span>
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-300 px-8 sm:px-14 py-5 text-center text-sm text-gray-700 tracking-wider">
          © {new Date().getFullYear()} Banque d'Algérie — Usage interne
          uniquement
        </div>
      </div>
    </div>
  );
}
