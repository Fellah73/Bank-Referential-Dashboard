"use client";
import { useUser } from "@/app/contexts/UserContext";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import EtablissementSection from "./components/EtablissementSection";

export default function PaysPage() {
  const { user, accessRoles } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  const pageKey = pathname.split("/").slice(-2)[0];

  useEffect(() => {
    if (user && !accessRoles(pageKey)) {
      router.back();
    }
  }, [user, pageKey]);

  if (user && !accessRoles(pageKey)) {
    return <div>Accès refusé</div>;
  }

  return <EtablissementSection />;
}
