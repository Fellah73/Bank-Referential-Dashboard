import { SidebarProvider } from "../contexts/SideBarContext";
import { UserProvider } from "../contexts/UserContext";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";

export const metadata = {
  title: "Tableau de bord | Gestion des Réservations",
  description:
    "Plate-forme de gestion automatisée des réservations de la billetterie, l'hébergement et la restauration — Algérie Télécom.",
  keywords: [
    "dashboard",
    "réservations",
    "billetterie",
    "hébergement",
    "restauration",
    "algérie télécom",
  ],
};

export default function DashboardLayout({ children }) {
  return (
    <SidebarProvider>
      <UserProvider>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Header />
          <div className="flex flex-1 relative">
            <Sidebar />
            <main className="flex-1 flex flex-col transition-all duration-300">
              {children}
            </main>
          </div>
        </div>
      </UserProvider>
    </SidebarProvider>
  );
}