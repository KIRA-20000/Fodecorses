// The Java Judge Server is a separate project.
// Connect this function after its HTTP endpoint and request format are agreed.
export async function sendToJudge(_submission) {
  return {
    sent: false,
    message: 'Java Judge Server is not connected yet. Submission remains PENDING.'
  };
}
