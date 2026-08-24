import React from 'react';
import { Sparkles } from 'lucide-react';
import { HealthStatus } from '../types';

interface HeaderProps {
  health: HealthStatus | null;
}

export const Header: React.FC<HeaderProps> = ({ health }) => {
  return (
    <header className="header">
      <div className="brand-badge">
        <Sparkles size={16} />
        <span>Powered by Qwen Vision-Language Model</span>
      </div>
      <h1>Qwen Video Captioner</h1>
      <p>
        Generate natural-language descriptions of your video content using Qwen multimodal frame understanding.
      </p>

      {health && !health.api_key_configured && (
        <div className="status-banner" style={{ marginTop: '1.25rem' }}>
          <span>⚠️ <strong>API Key Required:</strong> <code>QWEN_API_KEY</code> is not configured in <code>.env</code>. Please add your key to enable generation.</span>
        </div>
      )}
    </header>
  );
};
