import { useEffect, useState } from 'react';
import './InstallButton.css';
export default function InstallButton() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(() => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
  useEffect(() => {
    const capture = e => { e.preventDefault(); setPrompt(e); };
    const complete = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener('beforeinstallprompt', capture);
    window.addEventListener('appinstalled', complete);
    return () => { window.removeEventListener('beforeinstallprompt', capture); window.removeEventListener('appinstalled', complete); };
  }, []);
  async function install() {
    if (!prompt) return;
    setPrompt(null);
    try { await prompt.prompt(); const choice = await prompt.userChoice; if (choice.outcome === 'accepted') setInstalled(true); } catch (error) { console.warn('Install prompt unavailable', error); }
  }
  if (installed) return null;
  return <div className="pwa-install">{prompt ? <button type="button" onClick={install}>Install App</button> : <small>To install, use your browser menu and choose Install app or Add to Home Screen, if available. On iOS Safari, use Share.</small>}</div>;
}
