import { useAuth } from "../context/AuthContext";
import { DonorDashboard } from "./DonorDashboard";
import { HospitalDashboard } from "./HospitalDashboard";
import { AdminDashboard } from "./AdminDashboard";

export function AppDashboard() {
  const { user } = useAuth();
  if (!user) return null;

  if (user.role === "donor") return <DonorDashboard />;
  if (user.role === "hospital") return <HospitalDashboard />;
  return <AdminDashboard />;
}

