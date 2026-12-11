(async () => {
  // 1. Test web_logo image
  const imgRes = await fetch('http://localhost:3000/web_logo.png');
  console.log('web_logo.png HTTP status:', imgRes.status, 'Content-Type:', imgRes.headers.get('content-type'));

  function parseCookies(headers, jar = {}) {
    for (const h of headers) {
      const [part] = h.split(';');
      const eqIdx = part.indexOf('=');
      if (eqIdx !== -1) {
        jar[part.slice(0, eqIdx).trim()] = part.slice(eqIdx + 1).trim();
      }
    }
    return jar;
  }

  // Helper login
  async function testDashboard(username) {
    const jar = {};
    const loginGet = await fetch('http://localhost:3000/login');
    parseCookies(loginGet.headers.getSetCookie(), jar);
    const html = await loginGet.text();
    const csrf = html.match(/name="_csrf" value="([^"]+)"/)[1];
    const post = await fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ')
      },
      body: new URLSearchParams({ username, password: 'password123', _csrf: csrf }).toString(),
      redirect: 'manual'
    });
    parseCookies(post.headers.getSetCookie(), jar);
    const dRes = await fetch('http://localhost:3000/dashboard', {
      headers: { 'Cookie': Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ') },
      redirect: 'manual'
    });
    console.log(`[${username}] dRes status:`, dRes.status, 'Location:', dRes.headers.get('location'));
    const dHtml = await dRes.text();
    const hasWebLogo = dHtml.includes('src="/web_logo.png"');
    const hasKasLabel = dHtml.includes('Kas yang harus dibayar');
    const hasRp20rb = dHtml.includes('Rp 20rb');
    const hasLunas = dHtml.includes('Lunas');
    return { username, status: dRes.status, hasWebLogo, hasKasLabel, hasRp20rb, hasLunas };
  }

  console.log('Melvin (unpaid):', await testDashboard('melvin'));
  console.log('Chelsea (paid):', await testDashboard('chelsea'));
  console.log('Hansen (unpaid):', await testDashboard('hansen'));
})();
