/* Unified explainable diagnostics — Phase H3.2. */
(function(root){'use strict';
const rank={error:0,warning:1,info:2};
function createDiagnostic(x={}){return Object.freeze({code:String(x.code||'PACKAGE_DIAGNOSTIC'),severity:rank[x.severity]===undefined?'warning':x.severity,packageId:x.packageId||null,relatedPackageId:x.relatedPackageId||null,field:x.field||null,source:x.source||'package-resolver',message:String(x.message||'Package diagnostic.'),remediation:x.remediation||null,overridable:x.overridable===true,details:x.details&&typeof x.details==='object'?x.details:{}})}
function sortDiagnostics(items){return [...items].map(createDiagnostic).sort((a,b)=>rank[a.severity]-rank[b.severity]||String(a.packageId||'').localeCompare(String(b.packageId||''))||a.code.localeCompare(b.code)||a.message.localeCompare(b.message))}
function summarizeDiagnostics(items){const diagnostics=sortDiagnostics(items),counts={error:0,warning:0,info:0};diagnostics.forEach(d=>counts[d.severity]++);return{diagnostics,counts,valid:counts.error===0}}
const api={createDiagnostic,sortDiagnostics,summarizeDiagnostics};root.UWE_PACKAGE_DIAGNOSTICS_API=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
