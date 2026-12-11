import { AuthButton, type AuthButtonProps } from "@/components/auth/auth-button";

interface GateButtonProps extends Omit<AuthButtonProps, "children" | "intent" | "href"> {
  label: string;
}

export const GateButton = ({ label, ...props }: GateButtonProps) => (
  <AuthButton {...props}>{label}</AuthButton>
);
