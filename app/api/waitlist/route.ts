import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
    }

    // Save to file as simple persistence
    const logLine = `${new Date().toISOString()} | ${email}\n`;
    const filePath = path.join(process.cwd(), 'waitlist.log');
    
    try {
      await fs.appendFile(filePath, logLine);
    } catch {
      // In serverless, file write may fail — log to console
      console.log(`[WAITLIST] ${logLine.trim()}`);
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to process' }, { status: 500 });
  }
}
