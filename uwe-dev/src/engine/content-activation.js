/* UWE H5.6l — explicit package catalog vs campaign activation gates. */
(function(root){'use strict';
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 function assessPackage(pkg, options={}){
  const errors=[],warnings=[];
  if(!object(pkg)||typeof pkg.id!=='string'||typeof pkg.type!=='string')errors.push('package identity is invalid');
  if(!Array.isArray(pkg?.dependencies))errors.push('dependencies must be an array');
  const completion=pkg?.extensions?.mechanicalCompletion;
  const reviewRequired=completion?.requiresReview===true||pkg?.extensions?.requiresReview===true;
  const unresolved=Array.isArray(pkg?.extensions?.mechanization?.unresolvedDesignDecisions)?pkg.extensions.mechanization.unresolvedDesignDecisions.length:0;
  if(unresolved)errors.push(`${unresolved} unresolved design decisions remain`);
  if(reviewRequired)warnings.push('generated assumptions require review');
  const baseline=pkg?.extensions?.completeness==='gameplay-ready-baseline';
  const status=pkg?.status||'experimental';
  const catalogEligible=errors.length===0&&baseline&&['experimental','active'].includes(status);
  const approval=pkg?.extensions?.activation?.reviewApproved===true;
  const contextReady=options.contextResolved===true;
  const handlersReady=options.handlersReady===true;
  const dependenciesReady=options.dependenciesResolved===true;
  const campaignSelectable=catalogEligible&&status==='active'&&!reviewRequired&&approval&&contextReady&&handlersReady&&dependenciesReady&&pkg?.extensions?.activation?.campaignSelectable===true;
  if(!catalogEligible)warnings.push('package is not eligible for the experimental content catalog');
  if(status==='active'&&!campaignSelectable)warnings.push('active status alone does not grant campaign selection; explicit readiness gates remain required');
  return {valid:errors.length===0,catalogEligible,campaignSelectable,status,reviewRequired,errors,warnings};
 }
 function buildActivationReport(packages,options={}){
  const rows=(Array.isArray(packages)?packages:[]).map(pkg=>({id:pkg.id,...assessPackage(pkg,options)}));
  return {total:rows.length,catalogEligible:rows.filter(x=>x.catalogEligible).length,campaignSelectable:rows.filter(x=>x.campaignSelectable).length,blocked:rows.filter(x=>!x.catalogEligible).length,reviewRequired:rows.filter(x=>x.reviewRequired).length,packages:rows};
 }
 const api={assessPackage,buildActivationReport};root.UWE_CONTENT_ACTIVATION_API=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
