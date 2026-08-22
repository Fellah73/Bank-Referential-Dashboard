"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUser } from "@/app/contexts/UserContext"; 
import PaysSection from "./components/PaysSection";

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

  return <PaysSection />;
}
