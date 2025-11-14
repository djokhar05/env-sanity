import * as fs from 'fs';
import * as dotenv from 'dotenv';
import * as path from 'path';

export function parseEnvFile(filePath: string): Record<string, string> {
    try {
        // Check if file exists first
        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }

        // Read the file content
        const fileContent = fs.readFileSync(filePath, 'utf-8');

        // Parse using dotenv
        const parsed = dotenv.parse(fileContent);

        return parsed;
    } catch (error: any) {
        // Re-throw with cleaner message
        if (error?.message.includes('File not found')) {
            throw error; // Already has a clean message
        }

        throw new Error(`Failed to parse ${filePath}: ${error.message}`);
    }
}


export function resolveEnvFile(shortName: string): string {
  // If it's already a full path, use it
  if (shortName.includes('/') || shortName.includes('\\')) {
    return shortName;
  }
  
  // Try different naming patterns
  const patterns = [
    shortName,           // .prod
    `.env${shortName}`,  // .env.prod  
    `.env.${shortName.replace('.', '')}`, // .env.prod (if user typed "prod")
  ];
  
  // First, try current directory
  for (const pattern of patterns) {
    if (fs.existsSync(pattern)) {
      return pattern;
    }
  }
  
  // If not found and environment/ directory exists, try there
  if (fs.existsSync('environment') && fs.statSync('environment').isDirectory()) {
    for (const pattern of patterns) {
      const envPath = path.join('environment', pattern);
      if (fs.existsSync(envPath)) {
        return envPath;
      }
    }
  }
  
  // Not found anywhere - show helpful error
  const allPatterns = [
    ...patterns,
    ...patterns.map(p => `environment/${p}`)
  ];
  throw new Error(`Environment file not found. Tried: ${allPatterns.join(', ')}`);
}
