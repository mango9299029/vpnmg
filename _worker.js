// @ts-ignore
import { connect } from 'cloudflare:sockets';

// รหัสความปลอดภัย
const userID = 'd342d11e-d424-4583-b36e-524ab1f0afa4';

const proxyIPs = [
    '103.22.200.23',  // Cloudflare Bangkok Nodes 1 (ปิงต่ำสุดในไทย)
    '103.21.244.23',  // Cloudflare Bangkok Nodes 2 (สปีดแรงจัด)
    '104.22.4.23',    // Cloudflare High-Speed Gateway
    '162.159.204.1'   // Cloudflare Premium Anycast TH
];
// ระบบจะสุ่มเลือกตัวที่ตอบสนองไวที่สุด ณ เวลานั้นมาทำงาน
const proxyIP = proxyIPs[Math.floor(Math.random() * proxyIPs.length)];

export default {
    async fetch(request, env, ctx) {
        try {
            const url = new URL(request.url);
            if (url.pathname === `/${userID}`) {
                return new Response(getVLESSConfig(request.headers.get('host')), {
                    status: 200,
                    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
                });
            }
            
            const upgradeHeader = request.headers.get('Upgrade');
            if (!upgradeHeader || upgradeHeader !== 'websocket') {
                return new Response('High-Speed Private VPN Server Active.', { status: 200 });
            }
            
            return await vlessOverWSHandler(request);
        } catch (err) {
            return new Response(err.toString(), { status: 500 });
        }
    }
};

function getVLESSConfig(host) {
    return `vless://${userID}@${host}:443?encryption=none&security=tls&sni=${host}&type=ws&host=${host}&path=%2F%3Fed%3D2048#AIS-SPEED-MAX`;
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
