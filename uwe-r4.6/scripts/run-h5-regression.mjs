#!/usr/bin/env node
/**
 * H5 modular content/library migration regression runner.
 * Runs every phase-h5* Node and Python test from the repository root.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const testsDir=path.join(root,'tests');
const files=[];
function walk(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
    const full=path.join(dir,entry.name);
    if(entry.isDirectory())walk(full);
    else if(/^phase-h5/.test(path.relative(testsDir,full).split(path.sep)[0])&&/\.(?:mjs|py)$/i.test(entry.name))files.push(full);
  }
}
for(const entry of fs.readdirSync(testsDir,{withFileTypes:true}))if(entry.isDirectory()&&/^phase-h5/.test(entry.name))walk(path.join(testsDir,entry.name));
files.sort((a,b)=>a.localeCompare(b));
if(!files.length){console.error('No H5 regression tests discovered.');process.exit(2);}
let passed=0,failed=0;
for(const file of files){
  const relative=path.relative(root,file);
  const command=file.endsWith('.py')?'python3':process.execPath;
  const args=[file];
  console.log('\n'+'='.repeat(78));
  console.log('H5 TEST:',relative);
  console.log('$',command,...args);
  const result=spawnSync(command,args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024});
  if(result.stdout)process.stdout.write(result.stdout);
  if(result.stderr)process.stderr.write(result.stderr);
  if(result.error||result.status!==0){failed++;console.error('FAIL',relative,'exit=',result.status,'error=',result.error?.message||'');}
  else {passed++;console.log('PASS',relative);}
}
console.log('\n'+'='.repeat(78));
console.log(`H5 REGRESSION SUMMARY: ${passed} passed / ${failed} failed / ${files.length} total`);
if(failed)process.exitCode=1;
