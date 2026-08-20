import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "提前还贷计算器";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "loan_prepay",
    description: "提前还贷计算器：按参数精确计算，返回详细结果与说明。",
    parameters: {"amount":{"type":"number","required":true,"description":"贷款总额（万元）"},"annual_rate":{"type":"number","required":true,"description":"年利率（%）"},"remaining_months":{"type":"number","required":true,"description":"剩余还款期数（月）"},"prepay":{"type":"number","required":true,"description":"提前还款金额（万元）"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const r2 = (x) => Math.round(x * 100) / 100;
  const P = Number(a.amount) * 10000, annual = Number(a.annual_rate) / 100, remainingMonths = Number(a.remaining_months);
  const prepay = Number(a.prepay) * 10000;
  const r = annual / 12;
  const n = remainingMonths;
  const m = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const origInterest = m * n - P;
  const newPrincipal = P - prepay;
  const n2 = Math.ceil(Math.log(m / (m - newPrincipal * r)) / Math.log(1 + r));
  const interestShort = m * n2 - newPrincipal;
  const savedShort = origInterest - interestShort;
  const m2 = (newPrincipal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const interestReduce = m2 * n - newPrincipal;
  const savedReduce = origInterest - interestReduce;
  return { output: { amount: P, prepay, remaining_months: n, original_monthly: r2(m), original_total_interest: r2(origInterest), shorten_years: { new_months: n2, monthly: r2(m), saved_interest: r2(savedShort) }, reduce_payment: { monthly: r2(m2), saved_interest: r2(savedReduce) }, note: "估算值：等额本息、利率不变；实际以银行还款计划为准。" } };
})(args),
  }));
}

export { apply, inject, name };
