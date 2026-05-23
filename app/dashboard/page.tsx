import { redirect } from "next/navigation";
import { APP_ROUTES } from "@/lib/constants/routes";

export default function DashboardPage() {
  redirect(APP_ROUTES.home);
}
