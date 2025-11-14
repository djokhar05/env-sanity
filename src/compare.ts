import * as fs from 'fs';
import * as readline from 'readline';


export interface ComparisonResult {
    missing: string[];  // Keys present in file2 but missing in file1
    extra: string[];    // Keys present in file1 but missing in file2
    common: string[];   // Keys present in both files
}

export function compareEnvs(env1: Record<string, string>, env2: Record<string, string>): ComparisonResult {
    const keys1 = Object.keys(env1);
    const keys2 = Object.keys(env2);

    const missing = keys2.filter(key => !keys1.includes(key)); // In env2 but not in env1
    const extra = keys1.filter(key => !keys2.includes(key));  // In env1 but not in env2
    const common = keys1.filter(key => keys2.includes(key));  // In both

    return {
        missing,
        extra,
        common
    };
}


export function syncEnvs(masterEnv: Record<string, string>, targetEnv: Record<string, string>): Record<string, string> {
    const result = { ...targetEnv}; // Copy existing values

    // Add missing keys from masterEnv with empty string values
    for (const key of Object.keys(masterEnv)) {
        if (!(key in result)) {
            result[key] = ''; // // Empty placeholder
        }
    }

    return result;
}


export function writeEnvFile(filePath: string, envData: Record<string, string>, originalContent?: string): void {
    const lines: string[] = [];
    const processedKeys = new Set<string>();
    
    if (originalContent) {
        // Preserve original structure and comments
        const originalLines = originalContent.split('\n');
        
        for (const line of originalLines) {
            const trimmed = line.trim();
            
            // Keep comments and empty lines
            if (trimmed.startsWith('#') || trimmed === '') {
                lines.push(line);
                continue;
            }
            
            // Handle key=value lines
            const match = line.match(/^([^=]+)=/);
            if (match) {
                const key = match[1].trim();
                if (key in envData) {
                    lines.push(`${key}=${envData[key]}`);
                    processedKeys.add(key);
                } else {
                    // Key was removed, skip it
                    continue;
                }
            } else {
                lines.push(line);
            }
        }
        
        // Add new keys at the end
        for (const [key, value] of Object.entries(envData)) {
            if (!processedKeys.has(key)) {
                lines.push(`${key}=${value}`);
            }
        }
    } else {
        // No original content, just write key=value pairs
        for (const [key, value] of Object.entries(envData)) {
            lines.push(`${key}=${value}`);
        }
    }
    
    fs.writeFileSync(filePath, lines.join('\n') + '\n', 'utf-8');
}


export function askConfirmation(message: string): Promise<boolean> {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    
    return new Promise((resolve) => {
        rl.question(`${message} (y/N): `, (answer) => {
            rl.close();
            resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
        });
    });
}