import {
  ShieldCheck,
  Layout,
  CreditCard,
  Code,
  Pill,
  Smartphone,
  Server,
  Globe,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  "shield-check": ShieldCheck,
  layout: Layout,
  "credit-card": CreditCard,
  code: Code,
  pill: Pill,
  smartphone: Smartphone,
  server: Server,
  globe: Globe,
};

export default function ServiceIcon({ name, size = 22, className = "" }: { name: string; size?: number; className?: string }) {
  const Icon = MAP[name] ?? ShieldCheck;
  return <Icon size={size} strokeWidth={1.7} className={className} />;
}
