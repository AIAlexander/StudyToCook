"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Search } from "lucide-react";

function getTagClassName(tag: string) {
  const normalized = tag.trim();
  if (normalized === "蔬菜") return "bg-emerald-500/15 text-emerald-700 border-emerald-500/20";
  if (normalized === "主食") return "bg-orange-500/15 text-orange-700 border-orange-500/20";
  if (normalized === "肉类") return "bg-rose-500/15 text-rose-700 border-rose-500/20";
  if (normalized === "早餐") return "bg-slate-500/10 text-slate-700 border-slate-500/20";
  if (normalized === "午/晚餐") return "bg-violet-400 text-white border-violet-400/40";
  if (normalized === "汤") return "bg-sky-500/12 text-sky-700 border-sky-500/20";
  return "bg-secondary text-secondary-foreground";
}

interface Dish {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  tags: string[] | null;
  createdAt: string;
  userId: string;
}

interface DishListProps {
  initialDishes: Dish[];
}

export function DishList({ initialDishes }: DishListProps) {
  const [searchTerm, setSearchQuery] = useState("");
  const [mealTimeFilter, setMealTimeFilter] = useState<string>("all");
  const [ingredientFilter, setIngredientFilter] = useState<string>("all");

  const filteredDishes = initialDishes.filter((dish) => {
    // 1. Search by name (fuzzy match)
    const matchesSearch = dish.name.toLowerCase().includes(searchTerm.toLowerCase());

    // 2. Filter by Meal Time (Tag 1)
    let matchesMealTime = true;
    if (mealTimeFilter !== "all") {
      if (mealTimeFilter === "早餐") {
        matchesMealTime = dish.tags?.some((tag) => tag === "早餐") || false;
      } else if (mealTimeFilter === "午/晚餐") {
        matchesMealTime =
          dish.tags?.some((tag) => tag === "午/晚餐" || tag === "中/晚餐" || tag === "午餐" || tag === "晚餐" || tag === "中餐") ||
          false;
      } else {
        matchesMealTime = dish.tags?.some((tag) => tag === mealTimeFilter) || false;
      }
    }

    // 3. Filter by Ingredient Type (Tag 2)
    let matchesIngredient = true;
    if (ingredientFilter !== "all") {
      matchesIngredient = dish.tags?.some(tag => tag === ingredientFilter) || false;
    }

    return matchesSearch && matchesMealTime && matchesIngredient;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜索菜品名称..."
            className="pl-9 text-base md:text-sm"
            value={searchTerm}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap shrink-0">
          <div className="w-full sm:w-[130px]">
            <NativeSelect
              value={mealTimeFilter}
              onChange={(e) => setMealTimeFilter(e.target.value)}
            >
              <option value="all">所有时段</option>
              <option value="早餐">早餐</option>
              <option value="午/晚餐">午/晚餐</option>
            </NativeSelect>
          </div>

          <div className="w-full sm:w-[130px]">
            <NativeSelect
              value={ingredientFilter}
              onChange={(e) => setIngredientFilter(e.target.value)}
            >
              <option value="all">所有食材</option>
              <option value="蔬菜">蔬菜</option>
              <option value="肉类">肉类</option>
              <option value="主食">主食</option>
            </NativeSelect>
          </div>
        </div>
      </div>

      {/* Dish Grid */}
      {filteredDishes.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">没有找到匹配的菜品</p>
          {initialDishes.length === 0 && (
             <Link href="/dish/new">
              <Button variant="outline">立即生成</Button>
             </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredDishes.map((dish) => (
            <Card key={dish.id} className="overflow-hidden group hover:shadow-lg transition-all flex flex-col h-full">
              <div className="relative aspect-video">
                <Image
                  src={dish.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop"}
                  alt={dish.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start gap-2">
                    <CardTitle className="text-lg font-heading line-clamp-1" title={dish.name}>{dish.name}</CardTitle>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                    {dish.tags?.slice(0, 3).map((tag) => (
                        <Badge
                          key={tag}
                          variant="outline"
                          className={`text-xs px-1.5 py-0 border ${getTagClassName(tag)}`}
                        >
                            {tag}
                        </Badge>
                    ))}
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-2 flex-grow">
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {dish.description}
                </p>
              </CardContent>
              <CardFooter className="p-4 pt-0 mt-auto">
                <Link href={`/dish/${dish.id}`} className="w-full">
                  <Button className="w-full">
                    查看详情
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
