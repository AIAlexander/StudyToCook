import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/my-sidebar";
import { DishList } from "@/components/dish-list";

export default async function MyDishPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let userDishes: any[] = [];
  
  if (user) {
    const { data, error } = await supabase
      .from('dishes')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
      
    if (data) {
      userDishes = data.map(dish => ({
        ...dish,
        imageUrl: dish.image_url,
        createdAt: dish.created_at,
        userId: dish.user_id
      }));
    } else if (error) {
      console.error("Failed to fetch dishes:", error);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold font-heading">我的菜品</h1>
            <Link href="/dish/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" /> 吃什么
              </Button>
            </Link>
          </div>

          <DishList initialDishes={userDishes} />
        </main>
      </div>
    </div>
  );
}
