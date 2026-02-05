import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import OpenAI from "openai";
import { logLLM } from "@/lib/logger";
import path from "node:path";
import OSS from "ali-oss";

export const runtime = "nodejs";

const openai = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
});

function serializeError(error: unknown) {
  if (error instanceof Error) {
    const anyErr = error as any;
    const out: any = { name: error.name, message: error.message, stack: error.stack };
    if (anyErr?.code) out.code = anyErr.code;
    if (anyErr?.errno) out.errno = anyErr.errno;
    if (anyErr?.cause) out.cause = serializeError(anyErr.cause);
    return out;
  }
  try {
    return { value: JSON.stringify(error) };
  } catch {
    return { value: String(error) };
  }
}

function normalizeTokenUsage(usage: any) {
  if (!usage || typeof usage !== "object") return null;
  const prompt_tokens = usage.prompt_tokens ?? usage.promptTokens ?? usage.input_tokens ?? usage.inputTokens ?? null;
  const completion_tokens = usage.completion_tokens ?? usage.completionTokens ?? usage.output_tokens ?? usage.outputTokens ?? null;
  const total_tokens = usage.total_tokens ?? usage.totalTokens ?? null;
  if (prompt_tokens == null && completion_tokens == null && total_tokens == null) return null;
  return { prompt_tokens, completion_tokens, total_tokens };
}

function truncateText(value: unknown, maxLen: number) {
  const s = String(value ?? "");
  if (s.length <= maxLen) return s;
  return `${s.slice(0, maxLen)}…[truncated ${s.length - maxLen}]`;
}

function pickSearchResultsForLog(results: any) {
  const list = Array.isArray(results) ? results : [];
  return list.slice(0, 3).map((r) => ({
    url: r?.url ?? null,
    title: r?.title ?? null,
    score: r?.score ?? null,
    contentPreview: truncateText(r?.content ?? "", 240),
  }));
}

function logWorkflowStage(stage: 1 | 2 | 3 | 4 | 5 | 6, input: any, output: any) {
  logLLM(`DishGenerate:Stage${stage}`, input, output);
}

function logStep(_step: string, _input: any = {}, _output: any = {}) {}

function isRetryableNetworkError(error: unknown) {
  const e: any = error;
  const code = e?.code || e?.cause?.code;
  return code === "ECONNRESET" || code === "ETIMEDOUT" || code === "EAI_AGAIN" || code === "ENOTFOUND";
}

async function fetchWithRetry(
  _stepPrefix: string,
  url: string,
  init: RequestInit,
  opts: { retries: number; timeoutMs: number; retryDelayMs: number; retryBackoffFactor: number; silent?: boolean },
) {
  const { retries, timeoutMs, retryDelayMs, retryBackoffFactor } = opts;

  let attempt = 0;
  let delay = retryDelayMs;

  while (true) {
    attempt += 1;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const resp = await fetch(url, { ...init, signal: controller.signal });
      clearTimeout(timeout);
      return resp;
    } catch (e) {
      clearTimeout(timeout);
      const retryable = isRetryableNetworkError(e);
      if (!retryable || attempt > retries) throw e;
      await sleep(delay);
      delay = Math.round(delay * retryBackoffFactor);
    }
  }
}

async function searchWeb(query: string) {
  if (!process.env.TAVILY_API_KEY) {
    throw new Error("Missing TAVILY_API_KEY");
  }

  let response: Response;
  try {
    response = await fetchWithRetry(
      "WebSearch",
      "https://api.tavily.com/search",
      {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.TAVILY_API_KEY}`
      },
      body: JSON.stringify({
        query,
        search_depth: "basic",
        include_answer: false,
        include_raw_content: false,
        max_results: 3
      })
      },
      { retries: 2, timeoutMs: 15000, retryDelayMs: 600, retryBackoffFactor: 1.8 }
    );
  } catch (e) {
    throw e;
  }
  
  if (!response.ok) {
     throw new Error(`Tavily API error: ${response.status} ${response.statusText}`);
  }
  
  const json = await response.json();
  return json;
}

const MODEL_RULES = `
搜索结果筛选规则（强约束）

仅采用：
1. 有清晰文字步骤
2. 用户反馈明确（做过人数 / 评分 / 评论）
3. 以下情况 直接丢弃：
   - 只有图片、无文字步骤
   - 营销稿、软文、合集页
   - 步骤缺失或明显不可复刻的内容

使用规则说明
1. 至少参考 1 个有效来源
2. 若多个来源存在差异，仅用于交叉验证
3. 搜索结果仅作为步骤校验与补充

---------------------------------

根据检索结果，按照以下结构生成详细菜谱(JSON格式)：

\`\`\`json
{
    "title": "《{菜品名称}》",
    "description": "[根据检索结果，简单描述菜品]",
    "main_ingredients": [
        "主要食材1",
        "主要食材2",
        "主要食材3",
        "主要食材4"
    ],
    "ingredients": [
        {
            "name": "食材1",
            "amount": "用量1"
        },
        {
            "name": "食材2",
            "amount": "用量2"
        }
    ],
    "steps": [
        {
            "phase": "第一阶段",
            "description": "[详细操作]",
            "key_points": [
                "关键点1",
                "关键点2"
            ]
        }
    ],
    "tags": [
        "用餐时段（早餐/午/晚餐）",
        "主要食材（蔬菜/肉类/主食）",
        "是否是汤（是则填'汤'，否则不填）"
    ],
    "tips": [
        "注意事项1",
        "注意事项2"
    ],
    "trick": [
        "技巧说明"
    ]
}
\`\`\`

输出质量要求：

1.菜谱内容要求
- ✅ 食材用量必须精确（克、毫升、个等）
- ✅ 每个步骤必须可操作
- ✅ 技巧必须是实用的非显而易见的知识
- ✅ 注意事项必须是真正容易出错的点
- ✅ 标签生成要求（tags字段）：
  - 第一项必须是：早餐 或 午/晚餐。
  - 第二项必须是：蔬菜、肉类、或主食之一。
  - 第三项：如果是汤类，必须包含"汤"标签。
- ✅ main_ingredients 生成要求：
  - 必须是长度为 4 的数组
  - 仅填写食材名称，不要带用量/单位
  - 按照用料重要程度排序，最主要的原料排在前面

2. 禁止事项
- ❌ 不要使用模糊用量（如"适量"、"少许"）除非确实因人而异
- ❌ 不要省略关键步骤
- ❌ 不要遗漏食材安全相关信息
- ❌ 不要使用未经验证的来源
`;

function normalizeMainIngredients(dishData: any) {
  const fromModel = Array.isArray(dishData?.main_ingredients) ? dishData.main_ingredients : [];
  const normalized: string[] = [];
  for (const item of fromModel) {
    const s = String(item ?? "").trim();
    if (!s) continue;
    if (normalized.includes(s)) continue;
    normalized.push(s);
    if (normalized.length >= 4) break;
  }

  const fromIngredients = Array.isArray(dishData?.ingredients) ? dishData.ingredients : [];
  for (const ing of fromIngredients) {
    const s = String(ing?.name ?? "").trim();
    if (!s) continue;
    if (normalized.includes(s)) continue;
    normalized.push(s);
    if (normalized.length >= 4) break;
  }

  while (normalized.length < 4) {
    normalized.push(normalized[0] ?? "食材");
  }

  return normalized.slice(0, 4);
}

async function buildImagePrompt(dishName: string, mainIngredients: string[]) {
  const templatePath = path.join(process.cwd(), "docs", "prompt.txt");
  const template = await (await import("node:fs/promises")).readFile(templatePath, "utf8");
  const filled = template
    .replaceAll("{{dish_name}}", dishName)
    .replaceAll("{{main_ingredients_1}}", mainIngredients[0] ?? "")
    .replaceAll("{{main_ingredients_2}}", mainIngredients[1] ?? "")
    .replaceAll("{{main_ingredients_3}}", mainIngredients[2] ?? "")
    .replaceAll("{{main_ingredients_4}}", mainIngredients[3] ?? "");
  logStep(
    "ImagePrompt:Built",
    { dishName, mainIngredients },
    { length: filled.length, preview: filled.slice(0, 240) }
  );
  return filled;
}

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

async function generateImageWithGrsai(prompt: string) {
  const apiKey = process.env.GRSAI_API_KEY;
  if (!apiKey) {
    logStep("Grsai:Skipped", {}, { reason: "Missing GRSAI_API_KEY" });
    return null;
  }

  const primaryBaseUrl = (process.env.GRSAI_API_URL || process.env.GRSAI_BASE_URL || "https://api.grsai.com").replace(/\/+$/, "");
  const redundantBaseUrl = (process.env.GRSAI_REDUNDANT_API_URL || "").replace(/\/+$/, "");
  logStep("Grsai:BaseUrls", {}, { primary: primaryBaseUrl, redundant: redundantBaseUrl || null });

  const tryPlans: Array<{ label: "primary" | "redundant"; baseUrl: string; attempts: number }> = [
    { label: "primary", baseUrl: primaryBaseUrl, attempts: 1 },
    ...(redundantBaseUrl ? [{ label: "redundant" as const, baseUrl: redundantBaseUrl, attempts: 3 }] : []),
  ];

  const runOnce = async (baseUrl: string, label: string, attempt: number) => {
    const createUrl = `${baseUrl}/v1/draw/nano-banana`;
    logStep(
      "Grsai:CreateTask:Start",
      { baseUrl, label, attempt },
      { model: "nano-banana-fast", aspectRatio: "16:9", imageSize: "1K", promptLength: prompt.length }
    );

    let createResp: Response;
    try {
      createResp = await fetchWithRetry(
        `Grsai:${label}:CreateTask`,
        createUrl,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "nano-banana-fast",
            prompt,
            aspectRatio: "16:9",
            imageSize: "1K",
            webHook: "-1",
            shutProgress: true,
          }),
        },
        { retries: 0, timeoutMs: 20000, retryDelayMs: 800, retryBackoffFactor: 2 }
      );
    } catch (e) {
      logStep("Grsai:CreateTask:FetchError", { baseUrl, label, attempt }, { url: createUrl, error: serializeError(e) });
      return null;
    }

    if (!createResp.ok) {
      return null;
    }

    const createJson: any = await createResp.json().catch(() => null);
    const taskId = createJson?.data?.id || createJson?.id;
    if (!taskId) {
      logStep("Grsai:CreateTask:Error", { baseUrl, label, attempt }, { reason: "Missing task id", response: createJson });
      return null;
    }
    logStep("Grsai:CreateTask:Done", { baseUrl, label, attempt }, { taskId });

    for (let i = 0; i < 60; i++) {
      await sleep(1500);
      const resultUrl = `${baseUrl}/v1/draw/result`;
      let resultResp: Response;
      try {
        resultResp = await fetchWithRetry(
          `Grsai:${label}:Poll`,
          resultUrl,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({ id: taskId }),
          },
          { retries: 0, timeoutMs: 20000, retryDelayMs: 800, retryBackoffFactor: 2, silent: true }
        );
      } catch (e) {
        continue;
      }

      if (!resultResp.ok) {
        continue;
      }

      const resultJson: any = await resultResp.json().catch(() => null);
      const data = resultJson?.data || resultJson;
      const status = data?.status;
      if (status === "succeeded") {
        const url = data?.results?.[0]?.url;
        logStep("Grsai:Succeeded", { taskId, baseUrl, label, attempt }, { url });
        return typeof url === "string" ? url : null;
      }
      if (status === "failed") {
        logStep("Grsai:Failed", { taskId, baseUrl, label, attempt }, { failure_reason: data?.failure_reason, error: data?.error });
        return null;
      }
    }

    logStep("Grsai:Timeout", { baseUrl, label, attempt }, { taskId });
    return null;
  };

  for (const plan of tryPlans) {
    for (let i = 1; i <= plan.attempts; i++) {
      logStep("Grsai:Attempt:Start", { label: plan.label }, { baseUrl: plan.baseUrl, attempt: i, maxAttempts: plan.attempts });
      const url = await runOnce(plan.baseUrl, plan.label, i);
      if (url) return url;
      logStep("Grsai:Attempt:Failed", { label: plan.label }, { baseUrl: plan.baseUrl, attempt: i, maxAttempts: plan.attempts });
      if (plan.label === "redundant" && i < plan.attempts) {
        const backoffMs = 800 * Math.pow(2, i - 1);
        logStep("Grsai:Attempt:Backoff", { label: plan.label }, { backoffMs });
        await sleep(backoffMs);
      }
    }
  }

  return null;
}

async function downloadImageBytes(imageUrl: string) {
  logStep("ImageDownload:Start", { imageUrl });
  const resp = await fetch(imageUrl);
  if (!resp.ok) {
    return null;
  }
  const contentType = resp.headers.get("content-type") || "";
  const bytes = new Uint8Array(await resp.arrayBuffer());
  logStep("ImageDownload:Done", { imageUrl }, { contentType, size: bytes.byteLength });
  return { bytes, contentType };
}

function getOssClient() {
  const accessKeyId = process.env.ALIYUN_OSS_ACCESS_KEY_ID;
  const accessKeySecret = process.env.ALIYUN_OSS_ACCESS_KEY_SECRET;
  const bucket = process.env.ALIYUN_OSS_BUCKET_NAME;
  const region = process.env.ALIYUN_OSS_ENDPOINT;

  if (!accessKeyId || !accessKeySecret || !bucket || !region) {
    logStep("OSS:Client:MissingConfig", {}, { hasKeyId: !!accessKeyId, hasKeySecret: !!accessKeySecret, hasBucket: !!bucket, hasRegion: !!region });
    return null;
  }

  return new OSS({
    region,
    accessKeyId,
    accessKeySecret,
    authorizationV4: true,
    bucket,
  });
}

function inferImageExt(contentType: string) {
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  return "jpg";
}

async function uploadDishImageToOss(params: { dishId: string; bytes: Uint8Array; contentType: string }) {
  const client = getOssClient();
  if (!client) return null;

  const ext = inferImageExt(params.contentType);
  const objectKey = `dish/${params.dishId}.${ext}`;
  logStep("OSS:Upload:Start", { dishId: params.dishId }, { objectKey, contentType: params.contentType, size: params.bytes.byteLength });
  try {
    const result = await client.put(objectKey, Buffer.from(params.bytes), {
      headers: { "Content-Type": params.contentType || "image/jpeg" },
    });
    const url = typeof result?.url === "string" ? result.url : null;
    logStep("OSS:Upload:Done", { dishId: params.dishId }, { objectKey, url });
    if (!url) return null;
    return { url, objectKey };
  } catch (e) {
    logStep("OSS:Upload:Error", { dishId: params.dishId, objectKey }, { error: serializeError(e) });
    return null;
  }
}

export async function POST(req: Request) {
  const startTime = Date.now();
  logStep("Request:Start");
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      logStep("Auth:Unauthorized");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { mealType, option } = await req.json();
    logStep("Request:Parsed", { userId: user.id }, { mealType, option });

    // 1. Check user points
    logStep("Points:Check:Start", { userId: user.id });
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('dish_points')
      .eq('id', user.id)
      .single();

    if (profileError || !profile || (profile.dish_points || 0) < 2) {
      logStep("Points:Insufficient", { userId: user.id }, { dish_points: profile?.dish_points ?? null, error: profileError ? serializeError(profileError) : null });
      logWorkflowStage(1, { userId: user.id }, { mealType, option, dish_points: profile?.dish_points ?? null, error: profileError ? serializeError(profileError) : { message: "Insufficient points" } });
      return NextResponse.json(
        { error: "Insufficient points" },
        { status: 403 }
      );
    }
    logStep("Points:Check:Done", { userId: user.id }, { dish_points: profile.dish_points });
    logWorkflowStage(1, { userId: user.id }, { mealType, option, dish_points: profile.dish_points });

    // 2. Phase 1: Get 5 Dish Names from DeepSeek
    const namePrompt = `作为一个精通中式料理的大厨，请根据用户的需求推荐 5 道不同的家常菜。
    用餐类型：${mealType === 'breakfast' ? '早餐' : mealType === 'lunch' ? '午餐' : '晚餐'}
    用户偏好：${option || '随机推荐'}
    
    请严格返回一个 JSON 对象，格式如下：
    {
      "dishes": ["菜名1", "菜名2", "菜名3", "菜名4", "菜名5"]
    }
    
    推荐要随机一点，不要总是推荐重复的菜。`;

    let dishName = "";
    try {
      logStep("Phase1:LLM:Start", { model: "deepseek-chat" });
      const completion = await openai.chat.completions.create({
        messages: [{ role: "system", content: "You are a helpful assistant that outputs JSON." }, { role: "user", content: namePrompt }],
        model: "deepseek-chat",
        temperature: 1.3,
        response_format: { type: "json_object" }, 
      });
      
      const content = completion.choices[0].message.content || "";
      const tokenUsage = normalizeTokenUsage((completion as any)?.usage);
      logWorkflowStage(2, { model: "deepseek-chat", input: namePrompt }, { output: content, tokenUsage });
      logStep("Phase1:LLM:Raw", {}, { length: content.length, tokenUsage });

      const parsed = JSON.parse(content);
      const dishes = parsed.dishes || [];
      
      if (dishes.length > 0) {
        // Pick random dish
        const randomIndex = Math.floor(Math.random() * dishes.length);
        dishName = dishes[randomIndex];
      }
      logStep("Phase1:LLM:Done", {}, { dishesCount: Array.isArray(dishes) ? dishes.length : 0, picked: dishName, tokenUsage });
    } catch (apiError) {
      console.error("DeepSeek API error (Phase 1):", apiError);
      logStep("Phase1:LLM:Error", {}, { error: serializeError(apiError) });
      logWorkflowStage(2, { model: "deepseek-chat", input: namePrompt }, { error: serializeError(apiError), tokenUsage: null });
      return NextResponse.json(
        { error: "Failed to generate dish name" },
        { status: 502 }
      );
    }

    if (!dishName || dishName === "未知菜品") {
       logStep("Phase1:InvalidDishName", {}, { dishName });
       return NextResponse.json(
        { error: "Failed to generate valid dish name" },
        { status: 500 }
      );
    }

    // 3. Phase 2: Search Web (Tavily)
    const searchQuery = `site:xiachufang.com ${dishName} 做法`;
    let searchResults = { results: [] };
    let searchErrorForLog: unknown = null;
    try {
        searchResults = await searchWeb(searchQuery);
    } catch (searchError) {
        console.error("Tavily Search error:", searchError);
        logStep("Phase2:WebSearch:Error", { query: searchQuery }, { error: serializeError(searchError) });
        searchErrorForLog = searchError;
    }
    logWorkflowStage(
      3,
      { query: searchQuery },
      {
        resultCount: Array.isArray((searchResults as any)?.results) ? (searchResults as any).results.length : 0,
        results: pickSearchResultsForLog((searchResults as any)?.results),
        error: searchErrorForLog ? serializeError(searchErrorForLog) : null,
      },
    );

    // 4. Phase 3: Synthesis with DeepSeek
    const synthesisPrompt = `
    目标菜品：${dishName}
    
    以下是联网搜索到的参考资料（Search Results）：
    ${JSON.stringify(searchResults.results, null, 2)}
    
    请根据上述参考资料，结合以下规则生成详细菜谱。
    
    ${MODEL_RULES}
    `;

    let dishData: any = {
      title: `《${dishName}》`,
      description: "AI 生成失败",
      steps: [],
      ingredients: [],
      tips: [],
      trick: []
    };

    try {
        logStep("Phase3:LLM:Start", { model: "deepseek-chat" }, { dishName, searchCount: Array.isArray(searchResults?.results) ? searchResults.results.length : 0 });
        const completion = await openai.chat.completions.create({
            messages: [
                { role: "system", content: "You are a helpful assistant that outputs JSON." }, 
                { role: "user", content: synthesisPrompt }
            ],
            model: "deepseek-chat",
            response_format: { type: "json_object" }, 
        });
        
        const content = completion.choices[0].message.content;
        const tokenUsage = normalizeTokenUsage((completion as any)?.usage);
        logWorkflowStage(
          4,
          { model: "deepseek-chat", input: truncateText(synthesisPrompt, 4000) },
          { output: truncateText(content, 4000), tokenUsage },
        );
        logStep("Phase3:LLM:Raw", {}, { length: content?.length ?? 0, tokenUsage });

        if (content) {
            try {
                dishData = JSON.parse(content);
                logStep("Phase3:LLM:Parsed", {}, { title: dishData?.title, hasMainIngredients: Array.isArray(dishData?.main_ingredients), tags: dishData?.tags });
            } catch (e) {
                console.error("Failed to parse JSON (Phase 3):", content);
                logStep("Phase3:LLM:ParseError", {}, { error: serializeError(e), contentPreview: String(content).slice(0, 2000) });
            }
        }
    } catch (apiError) {
        console.error("DeepSeek API error (Phase 3):", apiError);
        logStep("Phase3:LLM:Error", {}, { error: serializeError(apiError) });
        logWorkflowStage(
          4,
          { model: "deepseek-chat", input: truncateText(synthesisPrompt, 4000) },
          { error: serializeError(apiError), tokenUsage: null },
        );
        return NextResponse.json(
            { error: "Failed to generate detailed recipe" },
            { status: 502 }
        );
    }

    // 5. Deduct points and record transaction
    logStep("Points:Deduct:Start", { userId: user.id }, { amount: 2 });
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ 
        dish_points: (profile.dish_points || 0) - 2,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (updateError) {
      console.error("Failed to deduct points:", updateError);
      logStep("Points:Deduct:Error", { userId: user.id }, { error: serializeError(updateError) });
      throw updateError;
    }
    logStep("Points:Deduct:Done", { userId: user.id }, { newPoints: (profile.dish_points || 0) - 2 });

    logStep("Transaction:Insert:Start", { userId: user.id }, { amount: -2, type: "usage" });
    const { error: txError } = await supabase
      .from('transactions')
      .insert({
        user_id: user.id,
        amount: -2,
        type: 'usage',
        description: `生成菜谱：${dishName}`,
      });
      
    if (txError) {
      console.error("Failed to record transaction:", txError);
      logStep("Transaction:Insert:Error", { userId: user.id }, { error: serializeError(txError) });
    } else {
      console.log("Transaction recorded successfully for user:", user.id);
      logStep("Transaction:Insert:Done", { userId: user.id });
    }
      
    // 6. Save dish to database
    // Remove manual tag logic
    const finalTags = (dishData.tags || [])
      .filter((tag: string) => tag && tag.trim() !== "")
      .map((tag: string) => {
        if (tag === "中/晚餐" || tag === "午餐" || tag === "晚餐" || tag === "中餐") return "午/晚餐";
        return tag;
      });

    const cleanName = dishData.title ? dishData.title.replace(/[《》]/g, '') : dishName;
    const mainIngredients = normalizeMainIngredients(dishData);
    logStep("Dish:Prepared", { dishName }, { cleanName, mainIngredients, tagCount: finalTags.length });

    const fallbackImageUrl = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop";

    logStep("Dish:Insert:Start", { userId: user.id }, { name: cleanName });
    const { data: savedDish, error: dishError } = await supabase
      .from('dishes')
      .insert({
        user_id: user.id,
        name: cleanName,
        image_url: fallbackImageUrl,
        description: dishData.description || `AI 推荐菜品`,
        tags: finalTags,
        steps: dishData.steps || [],
        ingredients: dishData.ingredients || [],
        tips: dishData.tips || [],
        tricks: dishData.trick || []
      })
      .select('id')
      .single();

    if (dishError) {
      console.error("Failed to save dish:", dishError);
      logStep("Dish:Insert:Error", { userId: user.id }, { error: serializeError(dishError) });
      throw dishError;
    }
    logStep("Dish:Insert:Done", { userId: user.id }, { dishId: savedDish.id });

    let finalImageUrl = fallbackImageUrl;
    let stage5Logged = false;
    let stage6Logged = false;
    try {
      logStep("Image:Workflow:Start", { dishId: savedDish.id }, { dishName: cleanName });
      const imagePrompt = await buildImagePrompt(cleanName, mainIngredients);
      logWorkflowStage(
        5,
        { dishId: savedDish.id, dishName: cleanName, model: "nano-banana-fast" },
        { prompt: truncateText(imagePrompt, 4000), promptLength: imagePrompt.length },
      );
      stage5Logged = true;
      const remoteImageUrl = await generateImageWithGrsai(imagePrompt);
      if (!remoteImageUrl) {
        logStep("Image:NoRemoteUrl", { dishId: savedDish.id }, { fallback: true });
        logWorkflowStage(6, { dishId: savedDish.id }, { ok: false, reason: "no_remote_image_url" });
        stage6Logged = true;
      } else {
        const downloaded = await downloadImageBytes(remoteImageUrl);
        if (!downloaded) {
          logStep("Image:Download:Empty", { dishId: savedDish.id }, { imageUrl: remoteImageUrl, fallback: true });
          logWorkflowStage(6, { dishId: savedDish.id }, { ok: false, reason: "download_failed", remoteImageUrl });
          stage6Logged = true;
        } else {
          const uploadResult = await uploadDishImageToOss({
            dishId: savedDish.id,
            bytes: downloaded.bytes,
            contentType: downloaded.contentType,
          });
          if (!uploadResult) {
            logStep("OSS:Upload:Empty", { dishId: savedDish.id }, { fallback: true });
            logWorkflowStage(6, { dishId: savedDish.id }, { ok: false, reason: "oss_upload_failed", remoteImageUrl });
            stage6Logged = true;
          } else {
            finalImageUrl = uploadResult.url;
            logWorkflowStage(
              6,
              { dishId: savedDish.id },
              {
                ok: true,
                remoteImageUrl,
                objectKey: uploadResult.objectKey,
                url: uploadResult.url,
                contentType: downloaded.contentType,
                size: downloaded.bytes.byteLength,
              },
            );
            stage6Logged = true;
            logStep("Dish:UpdateImage:Start", { dishId: savedDish.id }, { imageUrl: finalImageUrl });
            const { error: updateDishError } = await supabase
              .from("dishes")
              .update({ image_url: finalImageUrl })
              .eq("id", savedDish.id);
            if (updateDishError) {
              logStep("Dish:UpdateImage:Error", { dishId: savedDish.id }, { error: serializeError(updateDishError) });
            } else {
              logStep("Dish:UpdateImage:Done", { dishId: savedDish.id }, { imageUrl: finalImageUrl });
            }
          }
        }
      }
    } catch (e) {
      finalImageUrl = fallbackImageUrl;
      logStep("Image:Workflow:Error", { dishId: savedDish.id }, { fallback: true, error: serializeError(e) });
      if (!stage5Logged) {
        logWorkflowStage(5, { dishId: savedDish.id, dishName: cleanName, model: "nano-banana-fast" }, { error: serializeError(e) });
      }
      if (!stage6Logged) {
        logWorkflowStage(6, { dishId: savedDish.id }, { ok: false, reason: "image_workflow_error", error: serializeError(e) });
      }
    }
    logStep("Image:Workflow:Done", { dishId: savedDish.id }, { finalImageUrl });

    const duration = Math.ceil((Date.now() - startTime) / 1000);
    logStep("Request:Done", { userId: user.id }, { dishId: savedDish.id, duration, imageUrl: finalImageUrl });

    return NextResponse.json({ 
        id: savedDish?.id,
        name: cleanName,
        imageUrl: finalImageUrl,
        duration: duration
    });

  } catch (error) {
    console.error("Generate dish error:", error);
    logStep("Request:FatalError", {}, { error: serializeError(error) });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
