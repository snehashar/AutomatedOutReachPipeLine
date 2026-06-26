export const generatePersonalizedEmail = ({ companyName, companyDomain, contactName, designation }) => {
  const firstName = contactName?.split(' ')[0] || 'there';

  return {
    subject: `Helping ${companyName} streamline outbound growth`,
    html: `
      <p>Hi ${firstName},</p>
      <p>I noticed your work as ${designation || 'a leader'} at ${companyName}, and wanted to reach out with a focused idea for ${companyDomain}.</p>
      <p>Our team helps growth and operations teams discover relevant accounts, enrich decision-maker data, and launch carefully reviewed outreach without adding manual research overhead.</p>
      <p>If improving targeted outreach is on your roadmap, I would be glad to share a concise workflow your team could evaluate.</p>
      <p>Best,<br/>Automated Outreach Pipeline</p>
    `.trim(),
    text: `Hi ${firstName},

I noticed your work as ${designation || 'a leader'} at ${companyName}, and wanted to reach out with a focused idea for ${companyDomain}.

Our team helps growth and operations teams discover relevant accounts, enrich decision-maker data, and launch carefully reviewed outreach without adding manual research overhead.

If improving targeted outreach is on your roadmap, I would be glad to share a concise workflow your team could evaluate.

Best,
Automated Outreach Pipeline`
  };
};
