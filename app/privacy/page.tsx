export default function PrivacyPage() {
  return (
    <div className="container mx-auto py-12 md:py-24 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">隐私政策 (Privacy Policy)</h1>
      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6">
        <section>
          <h2 className="text-xl font-semibold mb-4">1. 信息收集</h2>
          <p className="text-muted-foreground">
            我们收集您在使用 StudyCook 时提供的信息，包括：
          </p>
          <ul className="list-disc pl-6 text-muted-foreground mt-2 space-y-2">
            <li>账户信息：您的电子邮件地址和用户名。</li>
            <li>使用数据：您生成的食谱、偏好设置和交易记录。</li>
            <li>技术数据：IP 地址、浏览器类型和设备信息。</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">2. 信息使用</h2>
          <p className="text-muted-foreground">
            我们使用收集的信息来：
          </p>
          <ul className="list-disc pl-6 text-muted-foreground mt-2 space-y-2">
            <li>提供和改进我们的 AI 食谱生成服务。</li>
            <li>处理您的积分购买和交易。</li>
            <li>个性化您的用户体验。</li>
            <li>发送服务通知和更新。</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">3. 数据存储与安全</h2>
          <p className="text-muted-foreground">
            您的数据存储在安全的服务器上（Supabase）。我们采取合理的安全措施来保护您的个人信息不被未经授权的访问或披露。生成的图片可能会存储在第三方云存储服务（阿里云 OSS）上。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">4. Cookie 使用</h2>
          <p className="text-muted-foreground">
            我们使用 Cookie 来维护您的登录状态和改进网站功能。您可以随时在浏览器设置中管理 Cookie。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">5. 第三方服务</h2>
          <p className="text-muted-foreground">
            我们使用第三方服务（如 AI 模型提供商）来处理您的请求。我们仅在必要时与这些服务共享您的输入数据（如食材偏好），不会出售您的个人信息。
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">6. 您的权利</h2>
          <p className="text-muted-foreground">
            您有权访问、更正或删除您的个人信息。您可以在账户设置中管理您的数据，或联系我们请求删除账户。
          </p>
        </section>
        
        <section>
          <h2 className="text-xl font-semibold mb-4">7. 政策更新</h2>
          <p className="text-muted-foreground">
            我们可能会不时更新本隐私政策。更新后的政策将在网站上发布。
          </p>
        </section>
      </div>
    </div>
  );
}
