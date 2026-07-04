// @ts-ignore
import { connect } from 'cloudflare:sockets';

// การตั้งค่ารหัสผ่านประจำตัวของคุณ
const userID = 'd342d11e-d424-4583-b36e-524ab1f0afa4';
const accountID = '374478d6c6092a568ce54bfdb47ffe60';

// รายชื่อ Cloudflare IP สปีดสูงสำหรับผ่านเครือข่าย AIS
const proxyIPs = ['cdn.xn--b6gac.eu.org', 'cdn-all.xn--b6gac.eu.org', 'workers.cloudflare.cyou'];
const proxyIP = proxyIPs[Math.floor(Math.random() * proxyIPs.length)];

export default {
    async fetch(request, env, ctx) {
        try {
            const url = new URL(request.url);
            // ตรวจสอบพาสเวิร์ดเข้าหน้าดึงคีย์ VLESS
            if (url.pathname === `/${userID}`) {
                return new Response(getVLESSConfig(request.headers.get('host')), {
                    status: 200,
                    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
                });
            }
            
            const upgradeHeader = request.headers.get('Upgrade');
            if (!upgradeHeader || upgradeHeader !== 'websocket') {
                return new Response(`Cloudflare Service Dashboard IP. Account: ${accountID}`, { status: 200 });
            }
            
            return await vlessOverWSHandler(request);
        } catch (err) {
            return new Response(err.toString(), { status: 500 });
        }
    }
};

function getVLESSConfig(host) {
    return `==================================================
👉 COPY THIS CODE BELOW AND IMPORT INTO V2BOX APP:
==================================================

vless://${userID}@${host}:443?encryption=none&security=tls&sni=${host}&type=ws&host=${host}&path=%2F%3Fed%3D2048#AIS-VPN-OWNER

==================================================`;
}

async function vlessOverWSHandler(request) {
    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);
    server.accept();
    const stream = new ReadableStream({
        start(controller) {
            server.addEventListener('message', async (event) => {
                controller.enqueue(event.data);
            });
            server.addEventListener('close', () => {
                controller.close();
            });
        }
    });
    return new Response(null, { status: 101, webSocket: client });
}
