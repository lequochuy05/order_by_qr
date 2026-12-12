import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readSrc = (relativePath) => readFileSync(resolve(testDir, '../../src', relativePath), 'utf8');

test('GC-REM-01 / BUG-AG-007: ServiceRequestCard passes full request object to onCancel matching useServiceRequestsQueue.handleCancel', () => {
  const cardSource = readSrc('features/service-requests/ui/ServiceRequestCard.jsx');
  const queueHookSource = readSrc('features/service-requests/model/useServiceRequestsQueue.js');
  const queueUiSource = readSrc('features/service-requests/ui/ServiceRequestQueue.jsx');

  // Card must pass the request object (not request.id) so handleCancel sees request?.id
  assert.match(cardSource, /onClick=\{\(\)\s*=>\s*onCancel\(request\)\}/);
  assert.doesNotMatch(cardSource, /onClick=\{\(\)\s*=>\s*onCancel\(request\.id\)\}/);

  // Cancel button is only rendered for PENDING requests
  assert.match(cardSource, /\{isPending && \([\s\S]*onCancel\(request\)[\s\S]*\)\}/);

  // Queue UI wires handleCancel to onCancel
  assert.match(queueUiSource, /onCancel=\{handleCancel\}/);

  // Hook guards request?.id, prompts confirm modal, and calls cancelMutation with { id: request.id }
  assert.match(
    queueHookSource,
    /const handleCancel = useCallback\(\s*async \(request\) => \{\s*if \(!request\?\.id \|\| actingId\) return;\s*const confirmed = await confirm\(copy\.cancelConfirmTitle, copy\.cancelConfirmMessage\);\s*if \(!confirmed\) return;[\s\S]*await cancelMutation\.mutateAsync\(\{ id: request\.id \}\)/,
  );
});

test('GC-REM-01 / BUG-AG-007: useCancelStaffServiceRequestMutation invalidates service-request queries on success and error', () => {
  const mutationsSource = readSrc('entities/service-request/api/serviceRequestMutations.js');

  assert.match(
    mutationsSource,
    /export const useCancelStaffServiceRequestMutation[\s\S]*mutationFn:\s*\(\{ id, reason \}\)\s*=>\s*serviceRequestService\.cancelStaffRequest\(id, reason\)[\s\S]*onSuccess:[\s\S]*invalidateAllServiceRequests\(\)[\s\S]*onError:[\s\S]*invalidateAllServiceRequests\(\)/,
  );
});
