import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { PricingCards } from "@/components/pricing-cards";

export default function PricingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <main className="flex-1 container mx-auto py-8 md:py-12 lg:py-24">
        <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 text-center">
          <h2 className="font-heading text-3xl leading-[1.1] sm:text-3xl md:text-6xl font-bold">
            选择适合您的方案
          </h2>
          <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
            低门槛试用，享受 AI 带来的烹饪便利。
          </p>
        </div>

        <PricingCards />
      </main>
    </div>
  );
}
