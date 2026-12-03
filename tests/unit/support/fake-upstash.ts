/** In-memory stand-in for the Upstash REST API (only the commands the app uses). */
export function createFakeUpstash() {
  const strings = new Map<string, string>();
  const zsets = new Map<string, Map<string, number>>();
  const z = (k: string) => zsets.get(k) ?? zsets.set(k, new Map()).get(k)!;

  function run([cmd, ...a]: string[]): unknown {
    switch (cmd.toUpperCase()) {
      case "GET": return strings.get(a[0]) ?? null;
      case "SET": strings.set(a[0], a[1]); return "OK";
      case "MGET": return a.map((k) => strings.get(k) ?? null);
      case "DEL": return a.reduce((n, k) => n + (strings.delete(k) || zsets.delete(k) ? 1 : 0), 0);
      case "INCR": { const v = Number(strings.get(a[0]) ?? 0) + 1; strings.set(a[0], String(v)); return v; }
      case "EXPIRE": return 1;
      case "TTL": return 600;
      case "ZADD": z(a[0]).set(a[2], Number(a[1])); return 1;
      case "ZREM": return z(a[0]).delete(a[1]) ? 1 : 0;
      case "ZCARD": return z(a[0]).size;
      case "ZREVRANGE": {
        const sorted = [...z(a[0])].sort((x, y) => y[1] - x[1]).map(([m]) => m);
        return sorted.slice(Number(a[1]), Number(a[2]) + 1);
      }
      default: throw new Error(`fake upstash: unsupported ${cmd}`);
    }
  }

  const fetchImpl = async (_url: string | URL | Request, init?: RequestInit) => {
    const commands = JSON.parse(String(init?.body)) as string[][];
    return new Response(JSON.stringify(commands.map((c) => ({ result: run(c) }))), { status: 200 });
  };
  return { fetch: fetchImpl, strings, zsets };
}
