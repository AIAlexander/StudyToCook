export default function TermsPage() {
  return (
    <div className="container mx-auto py-12 md:py-24 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">服务条款 (Terms of Service)</h1>
      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6">
        <section>
          <h2 className="text-xl font-semibold mb-4">1. 接受条款</h2>
          <p className="text-muted-foreground">
            欢迎使用 StudyCook。通过访问或使用我们的网站和服务，您同意受这些服务条款的约束。如果您不同意这些条款的任何部分，请不要使用我们的服务。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">2. 服务描述</h2>
          <p className="text-muted-foreground">
            StudyCook 提供基于人工智能的食谱生成服务。我们的 AI 模型会根据您的偏好推荐中式料理。虽然我们努力提供准确和安全的信息，但 AI 生成的内容可能存在误差，仅供参考。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">3. 用户账户</h2>
          <p className="text-muted-foreground">
            为了使用某些功能（如保存食谱、查看历史记录），您需要创建一个账户。您有责任维护您账户信息的保密性，并对您账户下的所有活动负责。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">4. 积分与计费</h2>
          <p className="text-muted-foreground">
            StudyCook 使用 Dish Point 系统。生成食谱需要消耗积分。您可以购买积分套餐。所有购买均为最终决定，除非法律另有规定，否则不予退款。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">5. 内容使用</h2>
          <p className="text-muted-foreground">
            您通过我们的服务生成的食谱和图片仅供个人非商业用途使用。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">6. 免责声明</h2>
          <p className="text-muted-foreground">
            我们的服务按“原样”提供。我们不保证 AI 生成的食谱总是完美的或适合您的特定饮食需求（如过敏原信息）。在烹饪前，请运用您的判断力。
          </p>
        </section>
        
        <section>
          <h2 className="text-xl font-semibold mb-4">7. 联系我们</h2>
          <p className="text-muted-foreground">
            如果您对这些条款有任何疑问，请联系我们。
          </p>
        </section>
      </div>
    </div>
  );
}
