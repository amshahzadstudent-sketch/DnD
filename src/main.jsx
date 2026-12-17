import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import { supabase, BOARD_ID } from './supabase';

const STORE_KEY = 'pbqueue2';
function readBoard() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch { return null; } }
async function fetchBoard() { if (!supabase) return readBoard(); const { data, error } = await supabase.from('game_state').select('state').eq('id', BOARD_ID).maybeSingle(); if (error) throw error; if (data?.state) { localStorage.setItem(STORE_KEY, JSON.stringify(data.state)); return data.state; } return readBoard(); }
function TVDisplay() {
  const [board, setBoard] = useState(null);
  const [status, setStatus] = useState('Connecting to live board…');
  const playerBoardUrl = `${window.location.origin}${window.location.pathname}?tv=1`;
  useEffect(() => {
    if (!supabase) { setStatus('Supabase is not configured.'); return; }
    let active = true;
    fetchBoard().then(b => { if(active){setBoard(b);setStatus('LIVE · updates automatically');} }).catch(e=>setStatus('Could not load board: '+e.message));
    const channel = supabase.channel('public-game-board').on('postgres_changes',{event:'*',schema:'public',table:'game_state',filter:`id=eq.${BOARD_ID}`},payload=>{if(active&&payload.new?.state){setBoard(payload.new.state);localStorage.setItem(STORE_KEY,JSON.stringify(payload.new.state));}}).subscribe();
    return () => { active=false; supabase.removeChannel(channel); };
  }, []);
  const players = board?.players || [];
  const byId = id => players.find(p => p.id === id)?.name || 'Player';
  const matches = board?.matches || [];
  const challenge = board?.cx || {};
  const challengeGame = challenge.cg?.[0] || null;
  const challengeTeams = challenge.teams || [];
  const challengeTeam = id => challengeTeams.find(t => t.id === id);
  const challengePlayerIds = challengeGame ? [challengeTeam(challengeGame.a), challengeTeam(challengeGame.b)].filter(Boolean).flatMap(t => t.playerIds || []) : [];
  const activeMatches = matches.slice(0, board?.courts || matches.length).filter((m, i) => m && i !== challenge.courtIndex);
  const busyIds = new Set(activeMatches.flatMap(m => (m.t1 || []).concat(m.t2 || [])));
  challengePlayerIds.forEach(id => busyIds.add(id));
  const waiting = players.filter(p => !p.rest && !busyIds.has(p.id) && !(challengeTeams.some(t => (t.playerIds || []).includes(p.id))));
  const teams = challengeTeams;
  return <main className="tv-page">
    <div className="tv-top"><div className="tv-branding"><img src="/logo.png" alt="Dink &amp; Drink Pickleball Club logo"/><div><div className="tv-kicker">DINK &amp; DRINK PICKLEBALL CLUB</div><h1>COURT <span>DISPLAY</span></h1></div></div><div className="tv-live"><i /> {status}</div></div>
    <div className="tv-main-layout">
      <div className="tv-board-content">
        {!board ? <section className="tv-empty"><h2>Waiting for the game board</h2><p>{status}</p></section> : <>
          <section className="tv-courts"><h2>OPEN PLAY COURTS</h2><div className="tv-grid">{Array.from({length:Math.max(1,board.courts||1)},(_,i)=>{const isChallenge=i===challenge.courtIndex;const m=matches[i];const cg=isChallenge?challengeGame:null;const ca=cg?challengeTeam(cg.a):null;const cb=cg?challengeTeam(cg.b):null;const isPlaying=!!(isChallenge?cg:m);return <article className="tv-court" key={i}><div className="tv-court-head"><span>COURT {i+1}{isChallenge?' · CHALLENGE':''}</span><b className={isPlaying?'playing':'available'}>{isPlaying?'PLAYING':isChallenge?'CHALLENGE COURT':'AVAILABLE'}</b></div>{cg&&ca&&cb?<div className="tv-match"><div>{(ca.playerIds||[]).map(id=><strong key={id}>{byId(id)}</strong>)}</div><em>VS</em><div>{(cb.playerIds||[]).map(id=><strong key={id}>{byId(id)}</strong>)}</div></div>:m?<div className="tv-match"><div>{(m.t1||[]).map(id=><strong key={id}>{byId(id)}</strong>)}</div><em>VS</em><div>{(m.t2||[]).map(id=><strong key={id}>{byId(id)}</strong>)}</div></div>:<div className="tv-free">{isChallenge?'WAITING FOR CHALLENGERS':'COURT IS OPEN'}</div>}</article>;})}</div></section>
          <section className="tv-bottom"><div><h2>UP NEXT</h2>{waiting.length?<ol className="tv-wait">{waiting.slice(0,8).map((p,i)=><li key={p.id}><b>{String(i+1).padStart(2,'0')}</b>{p.name}</li>)}</ol>:<p className="tv-muted">No players waiting right now.</p>}</div><div><h2>CHALLENGE COURT</h2>{teams.length?<div className="tv-teams">{teams.slice(0,4).map(t=><div key={t.id}><b>TEAM {t.id}</b><span>{(t.pl||[]).join(' & ')}</span></div>)}</div>:<p className="tv-muted">No challenge teams yet.</p>}</div></section>
        </>}
      </div>
      <aside className="tv-qr-panel"><div className="tv-qr-label">PLAYER ACCESS</div><h2>SCAN TO JOIN THE LIVE VIEW</h2><img className="tv-qr-image" src={`https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=12&data=${encodeURIComponent(playerBoardUrl)}`} alt="Scan to open the live player display"/><p>Scan with your phone camera to see live court assignments and the waiting list.</p><a href={playerBoardUrl} target="_blank" rel="noreferrer">OPEN PLAYER DISPLAY</a><small>{playerBoardUrl}</small></aside>
    </div>
    <footer className="tv-footer"><div className="tv-footer-brand"><img src="/logo.png" alt="DnD Pickleball logo"/><span>DnD PICKLEBALL · BOARD UPDATES AUTOMATICALLY</span></div><p>Designed &amp; Developed by <b>Khalid Medina</b></p><p><a href="mailto:ahdlee0@gmail.com">ahdlee0@gmail.com</a><span className="tv-sep">·</span><a href="tel:09670871100">09670871100</a></p></footer>
  </main>;
}
function App() {
  const isTV = new URLSearchParams(window.location.search).get('tv') === '1';
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const playerBoardUrl = `${window.location.origin}${window.location.pathname}?tv=1`;
  useEffect(() => { if (!supabase || isTV) return; supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>setSession(s)); return ()=>subscription.unsubscribe(); }, [isTV]);
  useEffect(() => {
    if (isTV || !session || !supabase) return;
    let active=true;
    (async()=>{try { const board=await fetchBoard(); if(board)localStorage.setItem(STORE_KEY,JSON.stringify(board)); window.DND_SYNC={save: state=>{supabase.from('game_state').upsert({id:BOARD_ID,state,updated_at:new Date().toISOString()}).then(({error})=>{if(error)console.error('Board sync failed:',error);});}}; if(active) { await import('./legacy.js'); const {data:existing}=await supabase.from('game_state').select('id').eq('id',BOARD_ID).maybeSingle(); if(!existing&&board)window.DND_SYNC.save(board); } } catch(e){setAuthMessage('Unable to load shared board: '+e.message);} })();
    return ()=>{active=false;};
  }, [session,isTV]);
  useEffect(() => {
    if (isTV || !session) return;
    const openBtn = document.getElementById('openReclub');
    const importBtn = document.getElementById('importReclubPlayers');
    const linkField = document.getElementById('reclubLink');
    const namesField = document.getElementById('reclubNames');
    const status = document.getElementById('reclubImportStatus');
    if (!openBtn || !importBtn) return;
    const openEvent = () => {
      const value = (linkField?.value || '').trim();
      try { const url = new URL(value); if (!['reclub.co','www.reclub.co','reclub.com','www.reclub.com'].includes(url.hostname) || !url.pathname.startsWith('/m/')) throw new Error(); window.open(url.href, '_blank', 'noopener,noreferrer'); }
      catch { if (status) status.textContent = 'Enter a valid Reclub event link (reclub.co/m/…).'; }
    };
    const importNames = () => {
      const names = [...new Set((namesField?.value || '').split(/\r?\n|,/).map(x=>x.trim()).filter(Boolean))];
      if (!names.length) { status.textContent = 'Paste player names first.'; return; }
      const list = document.getElementById('plist');
      const existing = new Set([...(list?.querySelectorAll('li') || [])].map(li => li.textContent.toLowerCase().trim()));
      const fresh = names.filter(n => !existing.has(n.toLowerCase()));
      if (!fresh.length) { status.textContent = 'No new names to import; all appear to be duplicates.'; return; }
      const nameInput = document.getElementById('nm');
      const addButton = document.getElementById('add');
      if (!nameInput || !addButton) { status.textContent = 'Player form is not ready. Refresh and try again.'; return; }
      fresh.forEach(name => { nameInput.value = name; addButton.click(); });
      status.textContent = `Imported ${fresh.length} player(s). ${names.length-fresh.length} duplicate(s) skipped.`;
      namesField.value = '';
    };
    openBtn.addEventListener('click', openEvent); importBtn.addEventListener('click', importNames);
    return () => { openBtn.removeEventListener('click', openEvent); importBtn.removeEventListener('click', importNames); };
  }, [session, isTV]);
  async function authenticate(mode){ if(!supabase){setAuthMessage('Supabase configuration is missing.');return;} setBusy(true);setAuthMessage(''); const result=mode==='signup'?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password}); setBusy(false); if(result.error)setAuthMessage(result.error.message); else if(mode==='signup'&&!result.data.session)setAuthMessage('Account created. Check your email to confirm, then sign in.'); }
  if (isTV) return <TVDisplay />;
  if (!supabase) return <main className="auth-wrap"><h1>DnD Pickleball</h1><p>Supabase connection is not configured. Add your VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the .env file.</p></main>;
  if (!session) return <main className="auth-wrap"><section className="auth-card"><img src="/logo.png" alt="DnD Pickleball"/><h1>Organizer sign in</h1><p>Sign in to manage the live board. Players can view the board using the QR code without signing in.</p><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Organizer email"/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"/><div className="auth-actions"><button className="pri" disabled={busy||!email||!password} onClick={()=>authenticate('signin')}>Sign in</button><button disabled={busy||!email||!password} onClick={()=>authenticate('signup')}>Create organizer account</button></div>{authMessage&&<p className="auth-message">{authMessage}</p>}</section></main>;
  return (
    <main>
      <div className="auth-bar"><span>Organizer: {session.user.email}</span><button onClick={()=>setShowQr(true)}>Show player QR code</button><button onClick={()=>supabase.auth.signOut()}>Sign out</button></div>
      <div className="brand"><img src="/logo.png" alt="Dink & Drink Pickleball Club logo" /></div>
      <header className="hero"><div><h1>DnD <span>pickleball</span></h1><p className="greet">Hello, Ayee! Welcome, host. Add your players and let’s get everyone playing.</p><p id="ev">Add everyone, pick a level for each player, and let the app rotate and match them.</p></div></header>
      <div className="qr-shortcut"><button className="pri" onClick={()=>setShowQr(true)}>Show player QR code</button><span>Players can scan this to view the live board.</span></div>
      <details className="burger-menu"><summary aria-label="Open menu"><span className="burger-icon">☰</span> Menu</summary><nav className="menu-panel" aria-label="Main navigation"><a href="#openplay">Open Play</a><a href="#chsec">Challenge Court</a><a href="#set">Settings</a><a href="#stsec">Standings</a><a href="?tv=1" target="_blank" rel="noreferrer">TV Display ↗</a><label htmlFor="menuCourt">Challenge Court will use</label><select id="menuCourt" aria-label="Choose challenge court"></select><button className="pri" id="menuStart">Start Challenge Court</button></nav></details>
      <section id="openplay"><details open><summary>Settings</summary><div id="set"></div></details></section>
      <section id="reclub-import" className="reclub-import"><h2>Import players from Reclub</h2><p className="hint">Paste your Reclub event link, open the event, then paste the player names below (one name per line). Review the names before importing.</p><div className="row"><input id="reclubLink" type="url" placeholder="https://reclub.co/m/EVENTCODE" aria-label="Reclub event link"/><button type="button" id="openReclub">Open Reclub event</button></div><textarea id="reclubNames" rows="6" placeholder="Player One&#10;Player Two&#10;Player Three" aria-label="Player names copied from Reclub" style={{width:'100%',marginTop:10}}></textarea><div className="row"><button type="button" className="pri" id="importReclubPlayers">Import player names</button><span id="reclubImportStatus" className="hint" role="status"></span></div><small className="hint">Reclub does not provide this app with approved roster API access. This importer uses the event link for reference and imports the names you paste; it does not scrape private event data.</small></section>
      <section><h2>Players</h2><div className="row"><input type="text" id="nm" placeholder="Player name" maxLength="24" aria-label="Player name" autoComplete="off"/><select id="lv" aria-label="Skill level"></select><select id="sx" aria-label="Man or woman"><option value="">Man/Woman</option><option value="M">Man</option><option value="W">Woman</option></select><button className="pri" id="add">Add player</button><button id="demo">Add demo players</button></div><ul className="plist" id="plist"></ul></section>
      <section className="play-area"><div className="court-board"><h2>Courts</h2><div id="courts"></div><button className="pri" id="fill">Fill empty courts</button></div><aside className="waiting-panel"><h2>Waiting list</h2><input type="text" id="queueSearch" placeholder="Search waiting players..." aria-label="Search waiting players" autoComplete="off"/><ol className="q" id="queue"></ol><div className="partner-request-box"><h3>Request Playmate / Partner</h3><p className="hint">Request 2 players to stay together on the same team, or 4 players to play in the same game. Their regular queue positions stay unchanged.</p><div className="partner-fields"><input type="text" id="partnerFrom" list="partnerFromNames" placeholder="Player 1 (required)" autoComplete="off" aria-label="Group player 1"/><datalist id="partnerFromNames"></datalist><input type="text" id="partnerWith" list="partnerWithNames" placeholder="Player 2 (required)" autoComplete="off" aria-label="Group player 2"/><datalist id="partnerWithNames"></datalist><input type="text" id="partnerThird" list="partnerThirdNames" placeholder="Player 3 (optional)" autoComplete="off" aria-label="Group player 3"/><datalist id="partnerThirdNames"></datalist><input type="text" id="partnerFourth" list="partnerFourthNames" placeholder="Player 4 (optional)" autoComplete="off" aria-label="Group player 4"/><datalist id="partnerFourthNames"></datalist><button className="pri" id="partnerAdd">Add playmate request</button></div><ol className="q" id="partnerRequests"></ol></div></aside></section>
      <section id="chsec"><h2>Challenge court</h2><p className="hint" style={{margin:'0 0 10px'}}>Choose a court and build teams from the Open Play waiting list. The teams at the front of this queue are reserved for Challenge Court; later teams may still play Open Play.</p><div id="cset"></div><div id="cmsg"></div><div id="chcourt"></div><div id="cinfo"></div><p className="meta" style={{margin:'14px 0 6px'}}><b>Teams waiting</b> (first come, first served)</p><ol className="q" id="chq"></ol></section>
      <section id="stsec"><h2>Standings</h2><ol className="q" id="stand"></ol></section><section><button id="reset">Reset everything</button></section>
      <footer className="foot"><p className="by">Designed &amp; Developed by <b>Khalid Medina</b></p><p><a href="mailto:ahdlee0@gmail.com">ahdlee0@gmail.com</a> <span aria-hidden="true">·</span> <a href="tel:09670871100">09670871100</a></p><p className="meta">© 2026 DnD Pickleball. All rights reserved.</p></footer>
      {showQr && <div className="qr-overlay" role="dialog" aria-modal="true" aria-label="Player QR code" onClick={()=>setShowQr(false)}><div className="qr-card" onClick={e=>e.stopPropagation()}><button className="qr-close" aria-label="Close" onClick={()=>setShowQr(false)}>×</button><img className="qr-logo" src="/logo.png" alt="DnD Pickleball logo"/><h2>Scan to view the live board</h2><p>Players can scan this QR code to see court assignments and the waiting list. No sign-in required.</p><img className="qr-image" src={`https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=12&data=${encodeURIComponent(playerBoardUrl)}`} alt="QR code linking to the player live board"/><a className="qr-open" href={playerBoardUrl} target="_blank" rel="noreferrer">Open player display</a><small>{playerBoardUrl}</small></div></div>}
    </main>
  );
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
