import { Card } from "../login/ui";
import { UpdatePasswordForm } from "./form";

export const metadata = { title: "Naya password · Todos" };

// proxy.ts sends signed-out visitors to /login, so only signed-in users (or reset links) get here.
export default function UpdatePasswordPage() {
  return (
    <Card title="Naya password" subtitle="Apna naya password do dafa likhein.">
      <UpdatePasswordForm />
    </Card>
  );
}
