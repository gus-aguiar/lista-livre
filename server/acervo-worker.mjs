import { parentPort, workerData } from "node:worker_threads";
import { setPriority } from "node:os";
import { montaArquivo } from "./acervo.mjs";
// No Linux, pid 0 é só esta thread: quem atende o visitante passa na frente.
try {
  setPriority(0, 19);
} catch {
  // Sem permissão: carrega na prioridade normal.
}
parentPort.postMessage(montaArquivo(workerData));
