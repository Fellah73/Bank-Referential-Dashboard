"use client";
import { useUser } from "@/app/contexts/UserContext"; 
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import AgenceSection from "./components/AgencesSection";

export default function WilayaPage() {
  const { user, accessRoles } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  const pageKey = pathname.split("/").slice(-4)[0];

  useEffect(() => {
    if (user && !accessRoles(pageKey)) {
      router.back();
    }
  }, [user, pageKey]);

  if (user && !accessRoles(pageKey)) {
    return <div>Accès refusé</div>;
  }

  const { id } = useParams();
  return <AgenceSection etablissementCode={id} />;
}
