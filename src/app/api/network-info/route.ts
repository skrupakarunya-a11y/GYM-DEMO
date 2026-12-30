import os from 'node:os';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const port = searchParams.get('port') || '3001';

  const nets = os.networkInterfaces();
  let lanIp: string | null = null;

  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        lanIp = net.address;
        break;
      }
    }
    if (lanIp) break;
  }

  return NextResponse.json({
    lanIp,
    lanUrl: lanIp ? `http://${lanIp}:${port}` : null,
  });
}
