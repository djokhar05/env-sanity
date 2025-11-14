#!/usr/bin/env node

import { Command } from 'commander';
import { parseEnvFile, resolveEnvFile } from './parser';
import { askConfirmation, compareEnvs, syncEnvs, writeEnvFile } from './compare';
import * as fs from 'fs';

const program = new Command();

program
    .name('env-sanity')
    .description('Environment file validator and sync utility.')
    .version('0.0.1');

program
    .command('compare <actual> <template>')
    .description('Compare actual env file against template/reference file')
    .action((actual: string, template: string) => {
        try {

            const resolvedActual = resolveEnvFile(actual);
            const resolvedTemplate = resolveEnvFile(template);
            
            console.log(`🔍 Comparing ${resolvedActual} against template ${resolvedTemplate}`);

            const env1 = parseEnvFile(resolvedActual);
            const env2 = parseEnvFile(resolvedTemplate);

            const result = compareEnvs(env1, env2);
            
            // Show results
            if(result.missing.length > 0){
                console.log(`⚠️  Missing in ${actual} (required by template):`, result.missing);
            }

            if(result.extra.length > 0){
                console.log(`➕  Extra in ${actual} (not in template):`, result.extra);
            }

            if(result.missing.length === 0 && result.extra.length === 0){
                console.log('✅ Files have matching keys!');
            }


            // Exit with error code if there are differences (for CI)
            if (result.missing.length > 0 || result.extra.length > 0) {
                process.exit(1);  // Non-zero = failure
            } else {
                process.exit(0);  // Zero = success
            }

        } catch (error: any) {
            console.error(`❌ Error: ${error.message}`);
            process.exit(1);
        }
    });

program
    .command('sync')
    .description('Sync target environment file with master environment file.')
    .requiredOption('--master <file>', 'Master environment file')
    .argument('<targets...>', 'Target files to sync')
    .action(async (targets: string[], options: { master: string }) => {
        try {
            const masterPath = resolveEnvFile(options.master);
            console.log(`🔄 Syncing from master: ${masterPath}`);

            const masterEnv = parseEnvFile(masterPath);

            for (const target of targets) {
                const targetPath = resolveEnvFile(target);
                console.log(`\n📝 Processing: ${targetPath}`);

                const targetEnv = parseEnvFile(targetPath);
                const comparison = compareEnvs(targetEnv, masterEnv);
                
                if (comparison.missing.length === 0) {
                    console.log('✅ Already in sync!');
                    continue;
                }

                console.log(`⚠️  Missing keys: ${comparison.missing.join(', ')}`);
                
                const confirmed = await askConfirmation(`Add ${comparison.missing.length} missing keys to ${targetPath}?`);
                
                if (confirmed) {
                    const originalContent = fs.readFileSync(targetPath, 'utf-8');
                    const syncedEnv = syncEnvs(masterEnv, targetEnv);
                    writeEnvFile(targetPath, syncedEnv, originalContent);
                    console.log('✅ File updated!');
                } else {
                    console.log('⏭️  Skipped');
                }
            }                

        } catch (error: any) {
            console.error(`❌ Error: ${error.message}`);
            process.exit(1);
        }
    })

program
    .command('compare-master')
    .description('Compare multiple files against a master file')
    .requiredOption('--master <file>', 'Master environment file')
    .argument('<targets...>', 'Target files to compare')
    .action((targets: string[], options: { master: string }) => {
        try {
            const masterPath = resolveEnvFile(options.master);
            console.log(`🔍 Comparing against master: ${masterPath}\n`);
            
            const masterEnv = parseEnvFile(masterPath);
            let hasIssues = false;
            
            for (const target of targets) {
                const targetPath = resolveEnvFile(target);
                console.log(`📄 Checking: ${targetPath}`);
                
                const targetEnv = parseEnvFile(targetPath);
                const result = compareEnvs(targetEnv, masterEnv);
                
                if (result.missing.length > 0) {
                    console.log(`  ⚠️  Missing: ${result.missing.join(', ')}`);
                    hasIssues = true;
                }
                
                if (result.extra.length > 0) {
                    console.log(`  ➕ Extra: ${result.extra.join(', ')}`);
                    hasIssues = true;
                }
                
                if (result.missing.length === 0 && result.extra.length === 0) {
                    console.log('  ✅ In sync!');
                }
                
                console.log(''); // Empty line
            }
            
            process.exit(hasIssues ? 1 : 0);
            
        } catch (error: any) {
            console.error('❌', error.message);
            process.exit(1);
        }
    });


program.parse();