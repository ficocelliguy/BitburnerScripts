/** @param {NS} ns */
export async function main(ns) {
  ns.ui.openTail();

  while (true) {
    const servers = ['home', ...ns.scan()];
    for (const host of servers) {
      while (true) {
        const hackDelay = ns.getWeakenTime('n00dles') - ns.getHackTime('n00dles');
        const growDelay = ns.getWeakenTime('n00dles') - ns.getGrowTime('n00dles');
        ns.scp(['crack.js', 'grow.js', 'weaken.js'], host)
        ns.exec('crack.js', host, { threads: 1, temporary: false }, 'n00dles', hackDelay);
        ns.exec('grow.js', host, { threads: 1, temporary: false }, 'n00dles', growDelay);
        const weakStarted = ns.exec('weaken.js', host, { threads: 1, temporary: false }, 'n00dles');

        if (!weakStarted) {
          break;
        }
      }
    }
    await ns.sleep(ns.getWeakenTime('n00dles'));
  }
}
