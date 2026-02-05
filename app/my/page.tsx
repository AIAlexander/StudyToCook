/*
 * @Author: wangshuhao
 * @Date: 2026-01-28 10:47:40
 */
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MOCK_USER } from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/server";

import { Sidebar } from "@/components/my-sidebar";
import { DeleteAccountButton } from "@/components/delete-account-button";

export default async function MyPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let dishPoints = 0;
  
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('dish_points')
      .eq('id', user.id)
      .single();
      
    if (profile) {
      dishPoints = profile.dish_points || 0;
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1">
        {/* Simple Sidebar for Desktop */}
        <Sidebar />

        <main className="flex-1 p-8">
           <div className="max-w-2xl space-y-8">
             <h1 className="text-3xl font-bold font-heading">个人中心</h1>
             
             <Card>
               <CardHeader>
                 <CardTitle className="font-heading">账户信息</CardTitle>
                 <CardDescription>管理您的账户和订阅</CardDescription>
               </CardHeader>
               <CardContent className="space-y-6">
                 <div className="space-y-1">
                   <p className="text-sm font-medium leading-none">邮箱</p>
                   <p className="text-sm text-muted-foreground">{user?.email || MOCK_USER.email}</p>
                 </div>
                 
                 <div className="flex items-center justify-between rounded-lg border p-4">
                   <div className="space-y-0.5">
                     <p className="text-sm font-medium">Dish Points</p>
                     <p className="text-2xl font-bold">{dishPoints}</p>
                   </div>
                   {dishPoints === 0 ? (
                     <Link href="/pricing">
                        <Button>获取点数</Button>
                     </Link>
                   ) : (
                      <Link href="/pricing">
                        <Button variant="outline">充值</Button>
                     </Link>
                   )}
                 </div>
               </CardContent>
             </Card>

             <Card className="border-destructive/50">
               <CardHeader>
                 <CardTitle className="text-destructive font-heading">危险区域</CardTitle>
                 <CardDescription>
                   永久删除您的账户和所有相关数据。此操作无法撤销。
                 </CardDescription>
               </CardHeader>
               <CardContent>
                 <DeleteAccountButton />
               </CardContent>
             </Card>
           </div>
        </main>
      </div>
    </div>
  );
}
