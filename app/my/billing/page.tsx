import { Sidebar } from "@/components/my-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DishUsageChart } from "@/components/dish-usage-chart";
import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import Image from "next/image";
import dishPointIcon from "@/assets/img/dish_point.png";
import { ArrowUpRight, ArrowDownLeft, FileText } from "lucide-react";

export default async function BillingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null; // Or redirect
  }

  // Fetch profile for dish points
  let profile = null;
  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  
  if (profileData) {
    profile = profileData;
  } else if (profileError) {
    // If the error code is 'PGRST116', it means no rows returned (which is expected for new users sometimes)
    // We can ignore this specific error or handle it gracefully
    if (profileError.code !== 'PGRST116') {
      console.error("Failed to fetch profile:", profileError);
    }
  }

  // Fetch transactions
  let transactionHistory: any[] = [];
  const { data: transactionsData, error: transactionsError } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (transactionsData) {
    transactionHistory = transactionsData.map(tx => ({
      ...tx,
      createdAt: tx.created_at, // Map snake_case to camelCase for compatibility
      userId: tx.user_id
    }));
  } else if (transactionsError) {
    console.error("Failed to fetch transactions:", transactionsError);
  }

  const latestUsageTx = transactionHistory.find((tx) => tx.type === "usage" && Number(tx.amount) < 0);
  const initialMonth = latestUsageTx?.createdAt ? String(latestUsageTx.createdAt).slice(0, 7) : undefined;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="max-w-4xl space-y-8">
            <div className="flex items-center justify-between">
               <h1 className="text-3xl font-bold font-heading">账单 & 积分</h1>
            </div>

            {/* Current Balance */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-md bg-primary/10 p-1">
                      <Image
                        src={dishPointIcon}
                        alt="Dish Points"
                        className="h-full w-full object-contain"
                        priority
                      />
                    </div>
                    <CardTitle>Dish Point</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{profile?.dish_points || 0}</div>
                  
                </CardContent>
              </Card>
            </div>

            <DishUsageChart initialMonth={initialMonth} />

            {/* Transaction History */}
             <Card>
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <div className="rounded-md bg-primary/10 p-2 text-primary">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle>积分记录</CardTitle>
                    <CardDescription>您的近期积分获取与消耗明细</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                 {transactionHistory.length === 0 ? (
                   <div className="text-center py-8 text-muted-foreground">
                     暂无记录
                   </div>
                 ) : (
                    <div className="space-y-4">
                      {transactionHistory.map((tx) => (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                        >
                          <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-full ${
                                tx.amount > 0 ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'
                              }`}>
                              {tx.amount > 0 ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{tx.description || (tx.amount > 0 ? '充值' : '消费')}</p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(tx.createdAt), 'yyyy-MM-dd HH:mm')}
                              </p>
                            </div>
                          </div>
                          <div className={`font-bold ${
                              tx.amount > 0 ? 'text-primary' : 'text-destructive'
                            }`}>
                            {tx.amount > 0 ? '+' : ''}{tx.amount}
                          </div>
                        </div>
                      ))}
                    </div>
                 )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
