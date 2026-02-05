import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, ChefHat, ArrowLeft, Lightbulb, Zap, Utensils } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

interface DishPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function DishPage({ params }: DishPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  
  const { data: dish, error } = await supabase
    .from('dishes')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !dish) {
    console.error("Dish not found:", error);
    notFound();
  }

  // Parse JSON fields if they are strings (Supabase might return them as objects automatically, but good to be safe)
  // In Supabase JS client, JSONB columns are returned as objects/arrays directly.
  const steps = Array.isArray(dish.steps) ? dish.steps : [];
  const ingredients = Array.isArray(dish.ingredients) ? dish.ingredients : [];
  const tips = Array.isArray(dish.tips) ? dish.tips : [];
  const tricks = Array.isArray(dish.tricks) ? dish.tricks : [];
  const tags = Array.isArray(dish.tags) ? dish.tags : [];

  return (
    <div className="flex flex-1 flex-col">
      <main className="flex-1 container mx-auto py-8 px-4">
        <Link href="/my/dish">
          <Button variant="ghost" className="mb-4 pl-0 hover:bg-transparent hover:text-primary">
            <ArrowLeft className="mr-2 h-4 w-4" /> 返回我的菜谱
          </Button>
        </Link>
        
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Left Column: Image & Basic Info */}
          <div className="space-y-6">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl shadow-lg">
              <Image
                src={dish.image_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop"}
                alt={dish.name}
                fill
                className="object-cover"
                priority
              />
            </div>
            
            <div>
              <h1 className="text-3xl font-bold font-heading md:text-4xl text-foreground">{dish.name}</h1>
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="px-3 py-1">
                    {tag}
                  </Badge>
                ))}
              </div>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                {dish.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* Removed Cooking Time as per request, but keeping structure if needed for other stats */}
                <div className="flex items-center p-4 bg-secondary/20 rounded-lg">
                  <ChefHat className="mr-3 h-6 w-6 text-primary" />
                  <span className="font-medium">中式料理</span>
                </div>
                <div className="flex items-center p-4 bg-secondary/20 rounded-lg">
                   <Utensils className="mr-3 h-6 w-6 text-primary" />
                   <span className="font-medium">{ingredients.length} 种食材</span>
                </div>
            </div>
          </div>
          
          {/* Right Column: Ingredients & Steps */}
          <div className="space-y-8">
            
            {/* Ingredients */}
            <Card>
                <CardContent className="pt-6">
                    <h3 className="mb-4 text-xl font-bold flex items-center">
                        <Utensils className="mr-2 h-5 w-5 text-primary" /> 食材清单
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {ingredients.map((ing: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center p-2 bg-muted/50 rounded-md">
                                <span className="font-medium">{ing.name}</span>
                                <span className="text-muted-foreground text-sm">{ing.amount}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Steps */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="mb-4 text-xl font-bold flex items-center">
                    <ChefHat className="mr-2 h-5 w-5 text-primary" /> 烹饪步骤
                </h3>
                <div className="space-y-6">
                  {steps.map((step: any, index: number) => (
                    <div key={index} className="relative pl-8 border-l-2 border-primary/20 pb-1 last:pb-0">
                      <span className="absolute -left-[9px] top-0 flex h-4 w-4 items-center justify-center rounded-full bg-primary ring-4 ring-background">
                      </span>
                      <div className="mb-1 text-sm font-bold text-primary">步骤 {index + 1}</div>
                      {typeof step === 'string' ? (
                          <p className="text-foreground">{step}</p>
                      ) : (
                          <>
                            <p className="font-medium text-foreground mb-1">{step.phase}</p>
                            <p className="text-muted-foreground mb-2">{step.description}</p>
                            {step.key_points && step.key_points.length > 0 && (
                                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 bg-muted/30 p-2 rounded">
                                    {step.key_points.map((kp: string, kpi: number) => (
                                        <li key={kpi}>{kp}</li>
                                    ))}
                                </ul>
                            )}
                          </>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tips & Tricks */}
            {(tips.length > 0 || tricks.length > 0) && (
                <div className="grid gap-6 md:grid-cols-2">
                    {tips.length > 0 && (
                        <Card className="bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-900">
                            <CardContent className="pt-6">
                                <h3 className="mb-3 text-lg font-bold flex items-center text-orange-700 dark:text-orange-400">
                                    <Lightbulb className="mr-2 h-5 w-5" /> 注意事项
                                </h3>
                                <ul className="space-y-2">
                                    {tips.map((tip: string, idx: number) => (
                                        <li key={idx} className="flex items-start text-sm text-orange-800 dark:text-orange-300">
                                            <span className="mr-2 mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                                            {tip}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}
                    
                    {tricks.length > 0 && (
                        <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
                            <CardContent className="pt-6">
                                <h3 className="mb-3 text-lg font-bold flex items-center text-blue-700 dark:text-blue-400">
                                    <Zap className="mr-2 h-5 w-5" /> 烹饪技巧
                                </h3>
                                <ul className="space-y-2">
                                    {tricks.map((trick: string, idx: number) => (
                                        <li key={idx} className="flex items-start text-sm text-blue-800 dark:text-blue-300">
                                            <span className="mr-2 mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                                            {trick}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}
                </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
