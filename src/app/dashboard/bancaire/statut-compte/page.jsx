"use client";
import { useUser } from "@/app/contexts/UserContext";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import AccountStatusSection from "./components/AccountStatusSection";

export default function AccountStatusPage() {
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

  return <AccountStatusSection />;
}
