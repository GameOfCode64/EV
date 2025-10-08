import AuthShell from "@/components/auth/auth-shell";
import SignUpForm from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Start your journey in minutes"
      sideTitle="Write less. Achieve more."
      sideDesc="Join thousands using our tools to move faster with clarity."
    >
      <SignUpForm />
    </AuthShell>
  );
}
