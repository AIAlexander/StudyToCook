import fs from 'fs';
import path from 'path';

export function logLLM(stage: string, input: any, output: any) {
  try {
    const now = new Date();
    const utc8Time = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    const today = utc8Time.toISOString().split('T')[0];
    const logDir = path.join(process.cwd(), 'logs');
    
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir);
    }

    const logFile = path.join(logDir, `${today}.log`);
    
    const timestamp = utc8Time.toISOString().replace('Z', '+08:00');

    const logEntry = `
[${timestamp}] [${stage}]
INPUT:
${JSON.stringify(input, null, 2)}

OUTPUT:
${JSON.stringify(output, null, 2)}

--------------------------------------------------------------------------------
`;

    fs.appendFileSync(logFile, logEntry);
  } catch (error) {
    console.error("Failed to write log:", error);
  }
}
