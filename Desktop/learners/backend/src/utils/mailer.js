/**
 * Simple mailer for demo purposes
 * In production, you'd use real SMTP services
 */
async function sendMail({ to, subject, html, from }) {
  // For demo purposes, just log the email and return a mock preview URL
  console.log('📧 Email would be sent:');
  console.log(`   To: ${to}`);
  console.log(`   Subject: ${subject}`);
  console.log(`   From: ${from || '"Learners" <no-reply@learners.local>'}`);
  console.log(`   Content: ${html.substring(0, 100)}...`);
  
  // Extract verification URL from HTML content for demo
  const urlMatch = html.match(/href="([^"]+)"/);
  const verifyUrl = urlMatch ? urlMatch[1] : null;
  
  // Return a demo preview URL that shows the verification content
  const previewUrl = verifyUrl ? 
    `http://localhost:5000/api/auth/verify-demo?url=${encodeURIComponent(verifyUrl)}` : 
    null;
  
  return { 
    info: { messageId: 'demo-' + Date.now() }, 
    previewUrl 
  };
}

module.exports = { sendMail };