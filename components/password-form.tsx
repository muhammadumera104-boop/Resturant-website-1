import { ApiForm } from "@/components/api-form";

export const PasswordForm = () => (
  <ApiForm url="/api/me/password" submit="Change password" success="Password changed. Other devices are logged out." clear fields={[
    { name: "current", label: "Current password", type: "password", autoComplete: "current-password" },
    { name: "password", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 10 characters." },
  ]} />
);
