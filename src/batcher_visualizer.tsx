import { NS, BasicHGWOptions } from '@ns';

/*
TODO:

 - track server stats over time
 - make graphs
 - record diff in server security and money due to each hack, grow, weaken, etc
 - record new stats after each hack, grow, weaken

 */

export async function main(ns: NS) {

  ns.disableLog('getServerMoneyAvailable');
  ns.disableLog('getServerMaxMoney');
  ns.disableLog('getServerSecurityLevel');
  ns.disableLog('getServerMinSecurityLevel');
  const batchTracking = {} as Record<string, HostStats>;

  globalThis.hack = trackHack;

  globalThis.weaken = async function (ns1: NS, host: string, opts: BasicHGWOptions | undefined) {
    return weakenOrGrow(true, ns1, host, opts);
  };

  globalThis.grow = async function (ns1: NS, host: string, opts: BasicHGWOptions | undefined) {
    return weakenOrGrow(false, ns1, host, opts);
  };

  ns.ui.openTail();
  ns.ui.resizeTail(700, 500);
  ns.clearLog();
  ns.printRaw(<DataDashboard />);

  await new Promise(() => ({}));

  function updateHostStats() {
    for (const host of Object.keys(batchTracking)) {
      batchTracking[host].moneyFraction = ns.getServerMoneyAvailable(host) / ns.getServerMaxMoney(host);
      batchTracking[host].security = `${ns.getServerSecurityLevel(host).toPrecision(3)}/${ns.getServerMinSecurityLevel(
        host,
      )}`;
    }
  }

  function DataDashboard(): React.ReactElement {
    useRerender(1000);
    updateHostStats();
    return <div>{JSON.stringify(batchTracking, null, 2)}</div>;
  }

  async function trackHack(ns1: NS, host: string, opts: BasicHGWOptions | undefined) {
    batchTracking[host] ??= getEmptyStats(host);
    batchTracking[host].hCount++;
    await ns1.hack(host, opts);
    const h = batchTracking[host];
    h.hCount--;
    if (h.currentBatch.includes('H')) {
      h.batchCounts[h.currentBatch] ??= 0;
      h.batchCounts[h.currentBatch]++;
      h.currentBatch = '';
    }
    h.currentBatch += 'H';
    h.mostRecentHits += 'H';
    h.mostRecentHits = h.mostRecentHits.slice(-12);
  }

  async function weakenOrGrow(weaken = false, ns1: NS, host: string, opts: BasicHGWOptions | undefined) {
    batchTracking[host] ??= getEmptyStats(host);
    if (weaken) {
      batchTracking[host].wCount++;
      await ns1.weaken(host, opts);
      batchTracking[host].wCount--;
    } else {
      batchTracking[host].gCount++;
      await ns1.grow(host, opts);
      batchTracking[host].gCount--;
    }
    const h = batchTracking[host];

    if (h.currentBatch.length >= 4) {
      h.batchCounts[h.currentBatch] ??= 0;
      h.batchCounts[h.currentBatch]++;
      h.currentBatch = '';
    }
    h.currentBatch += weaken ? 'W' : 'G';
    h.mostRecentHits += weaken ? 'W' : 'G';
    h.mostRecentHits = h.mostRecentHits.slice(-12);
  }

  function getEmptyStats(host: string): HostStats {
    return {
      hCount: 0,
      gCount: 0,
      wCount: 0,
      currentBatch: '',
      mostRecentHits: '',
      batchCounts: {},
      moneyFraction: ns.getServerMoneyAvailable(host) / ns.getServerMaxMoney(host),
      security: `${ns.getServerSecurityLevel(host).toPrecision(3)}/${ns.getServerMinSecurityLevel(host)}`,
    };
  }
}

type HostStats = {
  hCount: 0;
  gCount: 0;
  wCount: 0;
  currentBatch: string;
  mostRecentHits: string;
  batchCounts: Record<string, number>;
  moneyFraction: number | null;
  security: string;
};

export function useRerender(autoRerenderTime?: number) {
  const [__, setRerender] = React.useState(0);

  const rerender = React.useCallback(() => setRerender((currentValue) => currentValue + 1), []);

  React.useEffect(() => {
    if (!autoRerenderTime) return;
    const intervalID = setInterval(rerender, autoRerenderTime);
    return () => clearInterval(intervalID);
  }, [rerender, autoRerenderTime]);

  return rerender;
}

// apply global types
type HGWFn = (ns: NS, host: string, opts: BasicHGWOptions | undefined) => Promise<void>;
declare global {
  var hack: HGWFn | undefined;
  var weaken: HGWFn | undefined;
  var grow: HGWFn | undefined;
}
/*
// copy this into any script that needs it to avoid complaints
type HGWFn = (ns: NS, host: string, opts?: BasicHGWOptions) => Promise<void>;declare const hack: HGWFn | undefined;declare const weaken: HGWFn | undefined;declare const grow: HGWFn | undefined;
*/
