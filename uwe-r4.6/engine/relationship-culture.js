// RGS R0 recognition policy. Culture/law may affect recognition and consequences,
// never whether a partnership or relationship can be formed.
function rgsAssessRecognition(input = {}, policy = {}) {
  const relationshipType = String(input.relationshipType || 'partnership').toLowerCase();
  const restrictions = Array.isArray(policy.recognitionRules) ? policy.recognitionRules : [];
  const rule = restrictions.find(x => x && String(x.relationshipType || '').toLowerCase() === relationshipType);
  const status = rule?.status && ['recognised', 'unrecognised', 'contested', 'unknown'].includes(rule.status) ? rule.status : 'unknown';
  return { formationAllowed: true, recognitionStatus: status, inheritanceEffect: String(rule?.inheritanceEffect || 'unspecified'), socialConsequence: String(rule?.socialConsequence || ''), policyId: String(policy.id || '') };
}


// RGS R4.1 partnership assessment. Cultural/legal policy changes recognition and
// consequences only; it never rejects the existence of a relationship.
function rgsAssessPartnership(input = {}, policy = {}) {
  const kind = String(input.kind || input.relationshipType || 'romantic').toLowerCase();
  const relationshipType = kind === 'marriage' ? 'marriage' : kind === 'betrothal' ? 'betrothal' : 'romantic';
  const recognition = rgsAssessRecognition({ relationshipType }, policy);
  return {
    kind: relationshipType,
    formationAllowed: true,
    recognitionStatus: recognition.recognitionStatus,
    legalRecognition: input.legalRecognition || recognition.recognitionStatus,
    inheritanceEffect: recognition.inheritanceEffect,
    socialConsequence: recognition.socialConsequence,
    policyId: recognition.policyId
  };
}
