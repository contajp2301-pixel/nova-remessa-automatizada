/** Cliente HTTP para o hub de lançamentos (sincronização em tempo quase real). */

export async function postLancamentosHub(body: Record<string, unknown>): Promise<boolean> {
  try {
    const r = await fetch("/api/lancamentos/hub", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return r.ok;
  } catch {
    return false;
  }
}
