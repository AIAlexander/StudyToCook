"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { PRICING_PLANS } from "@/lib/mock-data";
import { motion } from "framer-motion";

export function PricingCards() {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      className="grid gap-8 pt-8 md:grid-cols-2 lg:gap-12 max-w-[64rem] mx-auto"
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
    >
      {PRICING_PLANS.map((plan) => (
        <motion.div key={plan.id} variants={item}>
          <Card className="flex flex-col h-full border-2 border-dashed border-primary/20 bg-card shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="text-3xl font-heading text-primary">{plan.name}</CardTitle>
              <CardDescription className="text-muted-foreground/80">{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 flex-1">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold font-heading">¥{plan.price}</span>
                <span className="text-lg font-normal text-muted-foreground">
                  / {plan.points} 点
                </span>
              </div>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-center">
                  <div className="mr-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10">
                    <Check className="h-3 w-3 text-primary" />
                  </div>
                  获得 {plan.points} Dish Points
                </li>
                <li className="flex items-center">
                  <div className="mr-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10">
                    <Check className="h-3 w-3 text-primary" />
                  </div>
                  可推荐 {plan.points / 2} 道菜品
                </li>
                <li className="flex items-center">
                  <div className="mr-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10">
                    <Check className="h-3 w-3 text-primary" />
                  </div>
                  永久有效
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Link href="/auth/login" className="w-full">
                <Button className="w-full font-bold shadow-md" size="lg">立即购买</Button>
              </Link>
            </CardFooter>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
