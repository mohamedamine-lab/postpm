import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'PostPM — LinkedIn posts for Data Pros';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #0A0A0F 0%, #12121A 50%, #0A0A0F 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
          <span style={{ fontSize: '64px' }}>✍️</span>
          <span style={{ fontSize: '56px', fontWeight: 800, color: '#F0F0F5' }}>
            <span style={{ color: '#6C63FF' }}>Post</span>PM
          </span>
        </div>
        <div style={{ fontSize: '32px', color: '#9999AA', textAlign: 'center', maxWidth: '800px', lineHeight: 1.4 }}>
          Turn project wins into polished LinkedIn posts.
        </div>
        <div style={{ fontSize: '24px', color: '#6C63FF', marginTop: '16px' }}>
          30 seconds. 3 drafts. No account needed.
        </div>
      </div>
    ),
    { ...size }
  );
}
