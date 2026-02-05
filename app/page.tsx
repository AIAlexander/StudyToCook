"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChefHat, Utensils, Sparkles } from "lucide-react";
import { PricingCards } from "@/components/pricing-cards";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  const features = [
    {
      icon: <Sparkles className="h-6 w-6 text-primary" />,
      title: "AI 智能推荐",
      description: "根据您的口味和需求，生成个性化菜谱。",
    },
    {
      icon: <Utensils className="h-6 w-6 text-primary" />,
      title: "三餐覆盖",
      description: "无论是早餐、午餐还是晚餐，都能找到灵感。",
    },
    {
      icon: <ChefHat className="h-6 w-6 text-primary" />,
      title: "详细做法",
      description: "提供详细的烹饪步骤，让小白也能变大厨。",
    },
  ];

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
    <div className="flex flex-1 flex-col overflow-hidden">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-background py-12 md:py-24 lg:py-32">
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none opacity-30">
            <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-accent blur-[100px]" />
            <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] rounded-full bg-secondary blur-[100px]" />
          </div>

          <div className="container mx-auto px-4 md:px-6">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
              <div className="flex flex-col justify-center space-y-8 text-center lg:text-left">
                <div className="space-y-4">
                  <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground">
                    今天吃什么？<br />
                    交给 <span className="text-primary relative inline-block">
                      AI
                      <svg className="absolute w-full h-3 -bottom-1 left-0 text-accent-foreground opacity-20" viewBox="0 0 100 10" preserveAspectRatio="none">
                        <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                      </svg>
                    </span> 决定
                  </h1>
                  <p className="max-w-[600px] mx-auto lg:mx-0 text-lg text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    中式料理 · 快速推荐 · 不再纠结。
                    <br />
                    让 <span className="font-bold text-foreground">StudyCook</span> 为你定制每一餐的美味计划。
                  </p>
                </div>
                <div className="flex flex-col gap-3 min-[400px]:flex-row justify-center lg:justify-start">
                  <Link href={user ? "/dish/new" : "/auth/login"}>
                    <Button size="lg" className="h-12 px-8 text-base font-bold shadow-lg shadow-primary/20 transition-transform hover:-translate-y-1">
                      开始使用 <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="#pricing">
                    <Button variant="outline" size="lg" className="h-12 px-8 text-base border-2">
                      查看价格
                    </Button>
                  </Link>
                </div>
                
                <div className="flex items-center justify-center lg:justify-start gap-4 text-sm text-muted-foreground">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[10px] font-bold overflow-hidden">
                         <img src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${i}`} alt="user" />
                      </div>
                    ))}
                  </div>
                  <p>已有 8,000+ 用户加入</p>
                </div>
              </div>

              <div className="mx-auto lg:mr-0 w-full max-w-[500px] lg:max-w-none aspect-square relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-[2rem] rotate-6 scale-95 blur-2xl -z-10" />
                <div className="relative h-full w-full rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white rotate-3 hover:rotate-0 transition-all duration-500 ease-out-back">
                   <Image
                    src="https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=1000&auto=format&fit=crop"
                    alt="Delicious Chinese Food"
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <ChefHat className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-foreground">今日推荐</p>
                        <p className="text-xs text-muted-foreground">红烧肉 - 烹饪时间 45 分钟</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="container mx-auto space-y-12 py-12 md:py-24 lg:py-32" id="features">
          <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 text-center">
            <h2 className="font-heading text-3xl leading-[1.1] sm:text-4xl md:text-5xl font-bold">
              功能特点
            </h2>
            <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
              基于强大的 AI 模型，为您提供最地道的中式料理建议。
            </p>
          </div>
          <motion.div 
            className="mx-auto grid justify-center gap-6 sm:grid-cols-2 md:max-w-[64rem] md:grid-cols-3"
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
          >
            {features.map((feature, index) => (
              <motion.div 
                key={index}
                variants={item}
                className="group relative overflow-hidden rounded-2xl border bg-card p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                  {feature.icon}
                </div>
                <h3 className="mb-2 font-heading text-xl font-bold">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                <div className="absolute bottom-0 right-0 p-4 opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none">
                  {feature.icon}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Pricing Section */}
        <section className="bg-muted/30 py-12 md:py-24 lg:py-32" id="pricing">
           <div className="container mx-auto px-4 md:px-6">
             <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 text-center mb-12">
              <h2 className="font-heading text-3xl leading-[1.1] sm:text-4xl md:text-5xl font-bold">
                简单透明的定价
              </h2>
              <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
                按需购买 Dish Point，无隐形消费。
              </p>
            </div>
            <PricingCards />
           </div>
        </section>

         {/* FAQ Section */}
         <section className="container mx-auto py-12 md:py-24 lg:py-32 scroll-mt-20" id="faq">
           <div className="grid gap-12 lg:grid-cols-2 lg:gap-24 items-start max-w-6xl mx-auto">
             <div className="space-y-4 text-center lg:text-left">
               <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold">
                常见问题
               </h2>
               <p className="text-muted-foreground text-lg">
                 这里有一些我们经常被问到的问题。如果您有其他疑问，请随时联系我们。
               </p>
               <Button variant="outline" className="mt-4">
                 联系客服
               </Button>
             </div>
             
             <div className="w-full">
               <Accordion type="single" collapsible className="w-full space-y-4">
                 <AccordionItem value="item-1" className="border-b-0">
                   <AccordionTrigger className="px-6 py-4 bg-card rounded-lg hover:bg-muted/50 hover:no-underline transition-colors [&[data-state=open]]:rounded-b-none">
                     什么是 Dish Point?
                   </AccordionTrigger>
                   <AccordionContent className="px-6 py-4 bg-card/50 rounded-b-lg text-muted-foreground">
                     Dish Point 是我们平台的点数，每次 AI 推荐一道菜品消耗 2 个点数。
                   </AccordionContent>
                 </AccordionItem>
                 <AccordionItem value="item-2" className="border-b-0">
                   <AccordionTrigger className="px-6 py-4 bg-card rounded-lg hover:bg-muted/50 hover:no-underline transition-colors [&[data-state=open]]:rounded-b-none">
                     推荐的菜谱准确吗？
                   </AccordionTrigger>
                   <AccordionContent className="px-6 py-4 bg-card/50 rounded-b-lg text-muted-foreground">
                     我们的 AI 经过大量中式菜谱训练，能提供非常地道且可执行的建议。
                   </AccordionContent>
                 </AccordionItem>
                 <AccordionItem value="item-3" className="border-b-0">
                   <AccordionTrigger className="px-6 py-4 bg-card rounded-lg hover:bg-muted/50 hover:no-underline transition-colors [&[data-state=open]]:rounded-b-none">
                     如何充值？
                   </AccordionTrigger>
                   <AccordionContent className="px-6 py-4 bg-card/50 rounded-b-lg text-muted-foreground">
                     登录后进入个人中心，点击“充值”按钮即可选择套餐进行购买。
                   </AccordionContent>
                 </AccordionItem>
               </Accordion>
             </div>
          </div>
        </section>

      </main>
    </div>
  );
}
