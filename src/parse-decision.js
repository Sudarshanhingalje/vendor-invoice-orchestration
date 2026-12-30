const text = String($input.first().json.output || '');
const src = $('Invoice Validation and Extraction Agent').first().json;
let ai = { decision: 'rejected', reason: 'Agent reply was not valid JSON' };
try { ai = JSON.parse(text.match(/\{[\s\S]*\}/)[0]); } catch (e) {}
const ok = src.errors.length === 0 && String(ai.decision).toLowerCase() === 'approved';
return [{ json: { ...src, decision: ok ? 'approved' : 'rejected', reason: src.errors.join('; ') || ai.reason } }];
