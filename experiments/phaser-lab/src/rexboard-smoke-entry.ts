import { runRexBoardSmoke } from './rexboard-smoke';

const status = document.querySelector<HTMLElement>('#rexboard-smoke-status');
try {
  const result = runRexBoardSmoke();
  if (status) {
    status.dataset.state = 'passed';
    status.textContent = JSON.stringify(result);
  }
} catch (error) {
  if (status) {
    status.dataset.state = 'failed';
    status.textContent = error instanceof Error ? error.stack ?? error.message : String(error);
  }
  throw error;
}