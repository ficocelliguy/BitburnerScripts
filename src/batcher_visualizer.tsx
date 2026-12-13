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
      batchTracking[host].status.push({
        moneyPercent: ns.getServerMoneyAvailable(host) / ns.getServerMaxMoney(host),
        security:ns.getServerSecurityLevel(host)
      })
      batchTracking[host].status = batchTracking[host].status.slice(-100);
    }
  }

  function getFormattedBatchStats(stats: HostStats) {
    const batches = Object.entries(stats.batchCounts).sort(([_, count1],[__, count2]) => count2 - count1);
    const mainItems = batches.slice(0,4);
    const otherCount = batches.slice(5).reduce((acc, [_, count]) => acc + count, 0);
    return <div>
      {mainItems.map(([batchType, count]) => <div>{batchType}: {count}</div>)}
      {otherCount ? <div>Other: {otherCount}</div> : ""}
    </div>
  }

  function StatusGraph({stats}: {stats: HostStats}) : React.ReactElement {
    const slice = stats.status.slice(-100);
    const data = [...Array(100-slice.length).fill({}), ...slice];  
    return <div style={{width: "200px", height: "100px", position: "relative"}}>
      {data.map(({moneyPercent, security}, index) => {
        if (!security) return "";
        const priorMoneyDiff = (data[index - 1]?.moneyPercent ?? moneyPercent) - moneyPercent;
        const priorSecurityDiff = (data[index - 1]?.security ?? security) - security;
        const moneyHeight = Math.max(2, Math.abs(priorMoneyDiff) * 100); 
        const moneyOffset = Math.floor((1-moneyPercent - (priorMoneyDiff > 0 ? priorMoneyDiff : 0)) * 100) + "px";
        const securityHeight = Math.max(2, Math.abs(priorSecurityDiff));
        const securityOffset = Math.floor(100-security - (priorSecurityDiff > 0 ? priorSecurityDiff : 0)) + "px";

        return <> 
        <div style={{width: "2px", height: moneyHeight  + "px", position: "absolute", left: index + "px", top: moneyOffset, backgroundColor: "yellow"}}></div>
        <div style={{width: "2px", height: securityHeight  + "px", position: "absolute", left: index + "px", top: securityOffset, backgroundColor: "blue"}}></div>
        </>}
    )}
    </div>;
  }



  function DataDashboard(): React.ReactElement {
    // TODO: host picker
    useRerender(1000);
    updateHostStats();
    return <div>
      {Object.entries(batchTracking).map(([hostname, stats]) => 
        <div>
          <div>
            <h2>{hostname} Stats</h2>
            <div>Money: {((batchTracking[hostname].status[batchTracking[hostname].status.length - 1]?.moneyPercent ?? 0) * 100).toPrecision(3)}%</div>
            <div>Security: {batchTracking[hostname].status[batchTracking[hostname].status.length - 1].security}/{ns.getServerMinSecurityLevel(hostname)}</div>
          </div>
          <div>
            <StatusGraph stats={stats}/>
          </div>
          <div>
            <h2>Scripts In Flight</h2>
            <div>Hacks: {stats.hCount}</div>
            <div>Grows: {stats.gCount}</div>
            <div>Weakens: {stats.wCount}</div>
          </div>
          <div>
            <h2>Batch Stats</h2>
            {getFormattedBatchStats(stats)}
          </div>
        </div>
      )}
    </div>;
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

    if (h.currentBatch.length >= 6) {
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
      status: [],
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
  status: {moneyPercent: number, security: number}[];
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
