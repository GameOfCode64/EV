import AuthShell from "@/components/auth/auth-shell";
import LoginForm from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your account"
      sideTitle="Your day, simplified."
      sideDesc="A focused inbox, subtle nudges, and smart tools to keep you moving."
    >
      <LoginForm />
    </AuthShell>
  );
}
