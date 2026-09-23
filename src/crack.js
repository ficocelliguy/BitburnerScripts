/** @param {NS} ns */
export async function main(ns) {
  ns.disableLog('ALL');
  const targetNode = ns.args[0] || '';
  const delay = ns.args[1] || 0;
  await hack(ns, targetNode, { additionalMsec: delay });
}
