"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Sparkles, Clock, ArrowRight } from "lucide-react";
import { CookingLoader } from "@/components/cooking-loader";
import { SuccessCelebration } from "@/components/success-celebration";

type MealType = 'breakfast' | 'lunch' | 'dinner';

export default function NewDishPage() {
  const router = useRouter();
  const [mealType, setMealType] = useState<MealType | null>(null);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [generatedDish, setGeneratedDish] = useState<{ name: string; id: string; duration: number; imageUrl?: string } | null>(null);

  const handleSubmit = async () => {
    if (!mealType) return;
    
    setIsLoading(true);
    setGeneratedDish(null);
    
    try {
      const response = await fetch("/api/dish/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mealType,
          option: query,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.error || "生成失败，请重试"); 
        setIsLoading(false);
        return;
      }

      const data = await response.json();
      setGeneratedDish(data);
      setShowModal(true);
      
    } catch (error) {
      console.error("Failed to generate dish:", error);
      alert("发生错误，请稍后重试");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col relative">
      <main className="flex-1 container mx-auto flex items-center justify-center py-8">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-center">AI 推荐助手</CardTitle>
            <CardDescription className="text-center">
              告诉我你想吃什么，或者让我为你决定
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>用餐类型 (必选)</Label>
              <div className="flex gap-2">
                <Button 
                  variant={mealType === 'breakfast' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setMealType('breakfast')}
                >
                  早餐
                </Button>
                <Button 
                  variant={mealType === 'lunch' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setMealType('lunch')}
                >
                  午餐
                </Button>
                <Button 
                  variant={mealType === 'dinner' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setMealType('dinner')}
                >
                  晚餐
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>想吃的菜 (可选)</Label>
              <Input 
                placeholder="例如：有点辣的，不要香菜..." 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            
            <div className="rounded-lg bg-slate-50 p-4 text-sm text-muted-foreground dark:bg-slate-900">
              <p>本次推荐将消耗 2 个 Dish Point</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full" 
              size="lg" 
              disabled={!mealType || isLoading}
              onClick={handleSubmit}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  正在生成美味...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  开始推荐
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </main>

      {/* Loading Modal Overlay */}
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <Card className="w-full max-w-md bg-background/95 border-primary/20 shadow-2xl">
             <CardContent className="pt-6">
                <CookingLoader />
             </CardContent>
          </Card>
        </div>
      )}

      {/* Success Modal Overlay */}
      {showModal && generatedDish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <Card className="w-full max-w-md animate-in fade-in zoom-in-95 duration-200 shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-b from-green-50 to-white dark:from-green-950/20 dark:to-background pt-6">
              <SuccessCelebration />
              <CardHeader className="text-center pb-2 pt-0">
                <CardDescription className="flex items-center justify-center gap-1 mt-2">
                  <Clock className="h-4 w-4" /> 
                  耗时 {generatedDish.duration} 秒
                </CardDescription>
              </CardHeader>
            </div>
            
            <CardContent className="space-y-4 pt-4">
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm overflow-hidden">
                {generatedDish.imageUrl && (
                  <div className="relative aspect-video w-full">
                    <Image
                      src={generatedDish.imageUrl}
                      alt={generatedDish.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-1">{generatedDish.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    AI 已为您精心准备了这道菜的详细做法。
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              <Link href={`/dish/${generatedDish.id}`} className="w-full">
                <Button className="w-full group" size="lg">
                  查看详情 <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button variant="ghost" onClick={() => setShowModal(false)} className="w-full">
                再生成一个
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
