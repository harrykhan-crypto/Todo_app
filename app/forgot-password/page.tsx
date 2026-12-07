import { Card } from "../login/ui";
import { ForgotForm } from "./form";

export const metadata = { title: "Password bhool gaye · Todos" };

export default function ForgotPasswordPage() {
  return (
    <Card title="Password bhool gaye?" subtitle="Apni email likhein, hum naya password banane ka link bhejenge.">
      <ForgotForm />
    </Card>
  );
}
