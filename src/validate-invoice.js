const b = $input.first().json.body || {};
const errors = [];
for (const k of ['invoiceNo','vendorId','gstin','amount','taxRate','tax','total'])
  if (b[k] === undefined || b[k] === '') errors.push('Missing ' + k);
const amount = Number(b.amount), rate = Number(b.taxRate), tax = Number(b.tax), total = Number(b.total);
if (!(amount > 0)) errors.push('Amount must be above 0');
if (!(Math.abs(amount * rate / 100 - tax) <= 1)) errors.push('Tax does not match rate');
if (!(Math.abs(amount + tax - total) <= 1)) errors.push('Total does not match');
const vendors = { V1001: '27AAAAA0000A1Z5', V1002: '29BBBBB1111B1Z4' };
if (vendors[b.vendorId] !== b.gstin) errors.push('Vendor or GSTIN not recognised');
if (![0,5,12,18,28,40].includes(rate)) errors.push('Unknown tax rate');
return [{ json: { invoice: b, errors } }];
