import type { ItemReport, MatchResult } from '../types/index.ts';

export function generateMatchEmailHtml(params: {
  recipientName: string;
  myReport: ItemReport;
  matchedReport: ItemReport;
  matchScore: number;
  explanation: string;
}): string {
  const { recipientName, myReport, matchedReport, matchScore, explanation } = params;
  const isMyReportLost = myReport.type === 'lost';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Potential Match Alert</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <!-- University Brand Header -->
    <tr>
      <td style="background-color: #0f172a; padding: 24px 32px; text-align: left;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td>
              <span style="display: inline-block; background-color: #0284c7; color: #ffffff; font-weight: 800; font-size: 14px; padding: 4px 10px; border-radius: 8px; margin-bottom: 6px;">CampusFind AI</span>
              <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.5px;">Campus Lost &amp; Found Notification</h1>
            </td>
            <td align="right">
              <span style="background-color: #22c55e; color: #ffffff; font-weight: bold; font-size: 13px; padding: 6px 12px; border-radius: 20px; display: inline-block;">
                ${matchScore}% Match
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Body Content -->
    <tr>
      <td style="padding: 32px;">
        <p style="font-size: 16px; line-height: 24px; margin-top: 0; color: #334155;">
          Hello <strong>${recipientName}</strong>,
        </p>
        <p style="font-size: 15px; line-height: 24px; color: #475569;">
          Good news! Our campus matching engine has detected a <strong>high-confidence potential match (${matchScore}%)</strong> for your <strong>${isMyReportLost ? 'lost' : 'found'}</strong> report:
        </p>

        <!-- Your Report Reference -->
        <div style="background-color: #f1f5f9; padding: 14px 18px; border-radius: 12px; margin-bottom: 20px; border-left: 4px solid #64748b;">
          <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700; color: #64748b;">Your Filed Report</span>
          <div style="font-size: 15px; font-weight: 700; color: #0f172a; margin-top: 2px;">${myReport.title}</div>
          <div style="font-size: 13px; color: #64748b;">${myReport.category} &bull; ${myReport.color} &bull; ${myReport.location} (${myReport.date})</div>
        </div>

        <!-- Matched Candidate Box -->
        <div style="background-color: #e0f2fe; padding: 20px; border-radius: 14px; border: 1px solid #bae6fd; margin-bottom: 24px;">
          <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700; color: #0369a1;">
            Newly Discovered Candidate (${matchedReport.type.toUpperCase()})
          </span>
          <div style="font-size: 18px; font-weight: 800; color: #0c4a6e; margin-top: 4px;">
            ${matchedReport.title}
          </div>
          <div style="font-size: 13px; color: #0369a1; margin-top: 4px;">
            <strong>Location:</strong> ${matchedReport.location} &bull; <strong>Date:</strong> ${matchedReport.date}
          </div>
          <p style="font-size: 13px; line-height: 20px; color: #075985; margin: 12px 0 0 0; background-color: #ffffff; padding: 12px; border-radius: 8px; border: 1px solid #e0f2fe;">
            &ldquo;${matchedReport.description}&rdquo;
          </p>
        </div>

        <!-- AI & Attribute Explanation -->
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 28px;">
          <strong style="font-size: 13px; color: #0f172a;">Match Rationale:</strong>
          <p style="font-size: 13px; color: #64748b; margin: 4px 0 0 0; line-height: 18px;">
            ${explanation}
          </p>
        </div>

        <!-- CTA Link -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center">
              <a href="#/matches" style="background-color: #0284c7; color: #ffffff; font-weight: 700; font-size: 15px; padding: 14px 28px; border-radius: 12px; text-decoration: none; display: inline-block; box-shadow: 0 4px 6px -1px rgba(2, 132, 199, 0.3);">
                Review Potential Match in Portal &rarr;
              </a>
            </td>
          </tr>
        </table>

        <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 24px; margin-bottom: 0;">
          All comparisons are classified as potential matches until ownership is verified by the parties.
        </p>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background-color: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
        CampusFind AI Notification System &bull; University Campus Safety &bull; Protected Safe Relay
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export function generateClaimEmailHtml(params: {
  ownerName: string;
  itemTitle: string;
  claimantName: string;
  claimantEmail: string;
  verificationDetails: string;
}): string {
  const { ownerName, itemTitle, claimantName, claimantEmail, verificationDetails } = params;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Ownership Claim Request</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <!-- Header -->
    <tr>
      <td style="background-color: #0f172a; padding: 24px 32px; text-align: left;">
        <span style="display: inline-block; background-color: #0284c7; color: #ffffff; font-weight: 800; font-size: 14px; padding: 4px 10px; border-radius: 8px; margin-bottom: 6px;">CampusFind AI</span>
        <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 700;">Action Required: New Ownership Claim</h1>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding: 32px;">
        <p style="font-size: 16px; line-height: 24px; margin-top: 0; color: #334155;">
          Hello <strong>${ownerName}</strong>,
        </p>
        <p style="font-size: 15px; line-height: 24px; color: #475569;">
          Another student (<strong>${claimantName}</strong>) has submitted an ownership claim request for the item you reported: <strong>${itemTitle}</strong>.
        </p>

        <!-- Submitted Proof -->
        <div style="background-color: #fef3c7; border: 1px solid #fde68a; border-radius: 12px; padding: 18px; margin: 20px 0;">
          <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700; color: #92400e;">
            Claimant's Submitted Ownership Proof:
          </span>
          <p style="font-size: 14px; color: #78350f; margin: 8px 0 0 0; font-family: monospace; line-height: 22px;">
            &ldquo;${verificationDetails}&rdquo;
          </p>
        </div>

        <p style="font-size: 14px; color: #64748b; line-height: 20px;">
          Please log into your portal to verify whether the proof matches your item's private characteristics. If satisfied, you can accept the claim to release contact coordinates for safe campus handoff.
        </p>

        <!-- CTA -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 24px;">
          <tr>
            <td align="center">
              <a href="#/my-reports" style="background-color: #0f172a; color: #ffffff; font-weight: 700; font-size: 15px; padding: 14px 28px; border-radius: 12px; text-decoration: none; display: inline-block;">
                Review &amp; Respond to Claim &rarr;
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background-color: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
        CampusFind AI Notification System &bull; University Privacy Protocol Enforced
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export function generateClaimStatusEmailHtml(params: {
  claimantName: string;
  itemTitle: string;
  status: 'accepted' | 'rejected' | 'resolved';
  ownerNote?: string;
}): string {
  const { claimantName, itemTitle, status, ownerNote } = params;
  const isAccepted = status === 'accepted' || status === 'resolved';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Claim Status Update</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0;">
    <tr>
      <td style="background-color: ${isAccepted ? '#065f46' : '#991b1b'}; padding: 24px 32px; text-align: left;">
        <span style="display: inline-block; background-color: rgba(255,255,255,0.2); color: #ffffff; font-weight: 800; font-size: 14px; padding: 4px 10px; border-radius: 8px; margin-bottom: 6px;">CampusFind AI</span>
        <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 700;">Claim Status: ${status.toUpperCase()}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 32px;">
        <p style="font-size: 16px; line-height: 24px; margin-top: 0; color: #334155;">
          Hello <strong>${claimantName}</strong>,
        </p>
        <p style="font-size: 15px; line-height: 24px; color: #475569;">
          Your ownership claim for <strong>${itemTitle}</strong> has been marked as <strong>${status.toUpperCase()}</strong> by the item reporter.
        </p>

        ${ownerNote ? `
        <div style="background-color: #f1f5f9; border-radius: 10px; padding: 14px; margin: 16px 0;">
          <strong style="font-size: 12px; color: #475569; text-transform: uppercase;">Message from Reporter:</strong>
          <p style="font-size: 14px; color: #0f172a; margin: 4px 0 0 0;">&ldquo;${ownerNote}&rdquo;</p>
        </div>` : ''}

        <p style="font-size: 13px; color: #64748b; margin-top: 20px;">
          ${isAccepted ? 'Please proceed with campus handoff at a public building (e.g. Student Center or Library Desk).' : 'If you believe this was an error, please file a detailed lost report or contact Campus Security.'}
        </p>
      </td>
    </tr>
    <tr>
      <td style="background-color: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
        CampusFind AI Notification System
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}
