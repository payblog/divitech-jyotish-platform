import { JyotishPlatform } from "@/components/JyotishPlatform";
import { AuthProvider } from "@/lib/auth-context";

export default function HomePage() {
  return (
    <AuthProvider>
      <JyotishPlatform />
    </AuthProvider>
  );
}
