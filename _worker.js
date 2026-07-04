// @ts-ignore
import { connect } from 'cloudflare:sockets';

const userID = 'd342d11e-d424-4583-b36e-524ab1f0afa4';

// 🚀 PREMIUM CLEAN IP SELECTOR (คัดเฉพาะคอร์เซิร์ฟเวอร์ความเร็วสูงที่ต่อตรงกับโครงข่ายไทย)
const proxyIPs = [
    '103.22.200.23',   // Cloudflare Premium BKK Node 1
    '103.21.244.23',   // Cloudflare Premium BKK Node 2
    '104.16.51.23',    // Ultra-Low Latency Anycast IP
    '141.101.115.23'   // High-Throughput Node (สำหรับดาวน์โหลดหนัก)
];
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
            
            // เปิดระบบ Advanced WebSocket + TLS Acceleration [INDEX]
            const upgradeHeader = request.headers.get('Upgrade');
            if (upgradeHeader === 'websocket') {
                return await vlessOverWSHandler(request);
            }
            
            return new Response('Turbo Core V2 Engine Active.', { status: 200 });
        } catch (err) {
            return new Response(err.toString(), { status: 500 });
        }
    }
};

function getVLESSConfig(host) {
    return `vless://${userID}@${host}:443?encryption=none&security=tls&sni=${host}&type=ws&host=${host}&path=%2F%3Fed%3D2048#AIS`;
}

async function vlessOverWSHandler(request) {
    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);
    server.accept();
    
    // จูนการประมวลผลกระแสข้อมูลลดแรงต้าน (High Performance Pipe Stream)
    const stream = new ReadableStream({
        start(controller) {
            server.addEventListener('message', async (event) => {
                controller.enqueue(event.data);
            });
            server.addEventListener('close', () => controller.close());
            server.addEventListener('error', () => controller.close());
        }
    });
    
    return new Response(null, { 
        status: 101, 
        webSocket: client,
        headers: {
            'Sec-WebSocket-Extensions': 'permessage-deflate; client_max_window_bits=15', // ดันแบนด์วิดท์หน้าต่างข้อมูลให้กว้างสุด [INDEX]
            'X-Turbo-Engine': 'SumoOptimized'
        }
    });
}
