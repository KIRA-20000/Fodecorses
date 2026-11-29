const VERDICT_MAP = {
  AC: 'ACCEPTED',
  WA: 'WRONG_ANSWER',
  TLE: 'TIME_LIMIT_EXCEEDED',
  MLE: 'MEMORY_LIMIT_EXCEEDED',
  RE: 'RUNTIME_ERROR',
  CE: 'COMPILATION_ERROR'
};

function getJudgeBaseUrl() {
  const baseUrl = process.env.JUDGE_BASE_URL?.trim().replace(/\/+$/, '');
  if (!baseUrl) {
    const error = new Error('Judge server is not configured. Set JUDGE_BASE_URL in backend/.env.');
    error.statusCode = 503;
    throw error;
  }
  return baseUrl;
}

function getJudgeTimeoutSignal() {
  const timeoutMs = Number(process.env.JUDGE_TIMEOUT_MS || 120000);
  return AbortSignal.timeout(Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 120000);
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function judgeHttpError(message, statusCode = 502) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Verify that this exact key already exists in Judginger.
 * Judginger calls this value problemKey (it is not its database numeric ID).
 * If JUDGE_BASE_URL is not configured yet, validation is deferred until submit.
 */
export async function validateJudgeProblemKey(problemKey) {
  const configuredBaseUrl = process.env.JUDGE_BASE_URL?.trim();
  if (!configuredBaseUrl) return null;

  let response;
  try {
    response = await fetch(
      `${getJudgeBaseUrl()}/problems/${encodeURIComponent(problemKey)}`,
      { method: 'GET', signal: getJudgeTimeoutSignal() }
    );
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      throw judgeHttpError('Timed out while checking the problem on Judge server.', 504);
    }
    throw judgeHttpError('Could not connect to the Judge server. Check JUDGE_BASE_URL and VM network access.', 502);
  }

  const judgeProblem = await readJson(response);
  if (response.status === 404) {
    throw judgeHttpError(`Judge problem key '${problemKey}' was not found. Create it on Judginger first.`, 400);
  }
  if (!response.ok) {
    throw judgeHttpError(judgeProblem.message || `Judge server returned HTTP ${response.status}.`, 502);
  }

  if (judgeProblem.problemKey && judgeProblem.problemKey !== problemKey) {
    throw judgeHttpError('Judge server returned a different problem key.', 502);
  }

  return judgeProblem;
}

/**
 * Judginger API contract:
 * POST /judge/problems/{problemKey}/submissions
 * multipart part "submission": application/json { time_limit, memory_limit }
 * multipart part "file": a .cpp file
 */
export async function sendToJudge(submission, problem) {
  if (!problem?.judgeProblemKey) {
    throw judgeHttpError('This problem is not linked to a Judge problem key.', 409);
  }

  const baseUrl = getJudgeBaseUrl();
  const timeLimitMs = Number(problem.timeLimit || 2000);
  const timeLimitSeconds = Math.ceil(timeLimitMs / 1000);
  const memoryLimitMb = Number(problem.memoryLimit || 256);

  if (!Number.isFinite(timeLimitSeconds) || timeLimitSeconds < 1 || timeLimitSeconds > 20) {
    throw judgeHttpError('Judge time limit must be between 1 and 20 seconds. Set the Fodecorses time limit in milliseconds accordingly.', 400);
  }
  if (!Number.isFinite(memoryLimitMb) || memoryLimitMb < 256 || memoryLimitMb > 1024) {
    throw judgeHttpError('Judge memory limit must be between 256 and 1024 MB.', 400);
  }

  const formData = new FormData();
  const judgeRequest = {
    time_limit: timeLimitSeconds,
    memory_limit: memoryLimitMb
  };

  // Blob content type is important: Spring @RequestPart deserializes this JSON part.
  formData.append(
    'submission',
    new Blob([JSON.stringify(judgeRequest)], { type: 'application/json' }),
    'submission.json'
  );
  formData.append(
    'file',
    new Blob([submission.sourceCode], { type: 'text/plain' }),
    'solution.cpp'
  );

  let response;
  try {
    response = await fetch(
      `${baseUrl}/judge/problems/${encodeURIComponent(problem.judgeProblemKey)}/submissions`,
      {
        method: 'POST',
        body: formData,
        signal: getJudgeTimeoutSignal()
      }
    );
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      throw judgeHttpError('Judge execution timed out before returning a result.', 504);
    }
    throw judgeHttpError('Could not connect to the Judge server. Check VM network access and port 8080.', 502);
  }

  const result = await readJson(response);
  if (!response.ok) {
    throw judgeHttpError(result.message || `Judge server returned HTTP ${response.status}.`, 502);
  }

  const rawVerdict = String(result.verdict || '').trim().toUpperCase();
  const mappedVerdict = VERDICT_MAP[rawVerdict];
  if (!mappedVerdict) {
    throw judgeHttpError(`Judge server returned an unknown verdict: '${rawVerdict || 'empty'}'.`, 502);
  }

  return {
    judgeSubmissionId: result.submissionId ? String(result.submissionId) : null,
    judgeVerdict: rawVerdict,
    verdict: mappedVerdict,
    failedTest: result.test || null,
    executionTime: Number.isFinite(Number(result.time)) ? Number(result.time) : 0, // milliseconds
    memoryUsed: Number.isFinite(Number(result.memory)) ? Number(result.memory) : 0 // kilobytes
  };
}
