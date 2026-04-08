import { redirect } from "next/navigation";

import { APP_ROUTES } from "@/lib/constants/routes";

export default function HomePage() {
  redirect(APP_ROUTES.login);
}
