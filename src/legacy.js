(function(){
var KEY="pbqueue2",D={name:"",single:false,courts:2,nl:3,match:"level",mix:true,cap:0,style:"fair",late:"arrive",mixed:false,rec:false,scores:false,to:11,deuce:true,limit:0,show:true,players:[],partnerRequests:[],matches:[null,null],hold:{w:[],l:[]},seq:0,id:1,played:0,cst:{},auto:false,cx:{type:"king",courts:1,courtIndex:0,single:false,wk:3,sk:11,we:3,se:11,ws:1,ss:11,wf:1,sf:12,phase:"play",cg:[null],king:[null],q4:[],ser:[],champ:null,msg:"",log:[],teams:[],tid:1}};
var S=JSON.parse(JSON.stringify(D));
try{var o=JSON.parse(localStorage.getItem(KEY));if(o&&o.players)for(var k in o)S[k]=o[k];}catch(e){}
S.partnerRequests=(S.partnerRequests||[]).map(function(r){return r.ids?r:{ids:[r.a,r.b]};});
delete S.groupQueue;
var LN={3:["Beginner","Intermediate","Advanced"],4:["Beginner","Intermediate","Upper intermediate","Advanced"],5:["Beginner","Lower intermediate","Intermediate","Upper intermediate","Advanced"]};
var NUM=["courts","nl","cap","to"],BOOL=["single","mix","mixed","rec","scores","deuce","show","auto"];
function $(i){return document.getElementById(i);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}if(window.DND_SYNC&&window.DND_SYNC.save)window.DND_SYNC.save(S);}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function P(id){return S.players.filter(function(p){return p.id===id;})[0];}
function eff(p){return p.games+p.credit;}
function act(){return S.players.filter(function(p){return!p.rest;});}
function maxE(){var a=act().map(eff);return a.length?Math.max.apply(null,a):0;}
function minE(){var a=act().map(eff);return a.length?Math.min.apply(null,a):0;}
function busy(){var s={},valid={};S.players.forEach(function(p){valid[p.id]=1;});S.matches.slice(0,S.courts).forEach(function(m,i){if(m&&i!==S.cx.courtIndex&&Array.isArray(m.t1)&&Array.isArray(m.t2))m.t1.concat(m.t2).forEach(function(id){if(valid[id])s[id]=1;});});if(S.style==="wvw"){S.hold.w.concat(S.hold.l).forEach(function(t){(t||[]).forEach(function(id){if(valid[id])s[id]=s[id]||2;});});}return s;}
function cmp(a,b){if(a.top||b.top){var top=(b.top||0)-(a.top||0);if(top)return top;}return eff(a)-eff(b)||a.since-b.since||a.tie-b.tie;}
function promotePlayer(id){var p=P(+id);if(!p||p.rest||busy()[p.id]||cxReserved()[p.id])return false;var maxTop=S.players.reduce(function(m,x){return Math.max(m,x.top||0);},0);p.top=maxTop+1;S.seq=Math.max(S.seq,p.top);return true;}
function cxReserved(){var c=S.cx,ids={};cxIds().forEach(function(tid){var t=T(tid);if(t)(t.playerIds||[]).forEach(function(id){ids[id]=1;});});cxQueue().slice(0,2).forEach(function(t){(t.playerIds||[]).forEach(function(id){ids[id]=1;});});return ids;}
function queue(){var b=busy(),reserved=cxReserved();return act().filter(function(p){return!b[p.id]&&!reserved[p.id];}).sort(cmp);}
function take(l,n){
if(S.mixed&&n===4){var g=[],m=0,w=0;l.forEach(function(p){if(g.length>=4)return;if(p.sex==="M"&&m>=2)return;if(p.sex==="W"&&w>=2)return;g.push(p);if(p.sex==="M")m++;if(p.sex==="W")w++;});if(g.length===4)return g;}
return l.slice(0,n);
}
function pickGame(q){
var N=S.single?2:4;if(q.length<N)return null;
if(!S.single){var front=q.slice(0,4).map(function(p){return p.id;});var fullGroup=(S.partnerRequests||[]).filter(function(r){return r.ids&&r.ids.length===4&&r.ids.every(function(id){return front.indexOf(id)>-1;});})[0];if(fullGroup)return fullGroup.ids.map(P);}
if(S.match==="all")return take(q,N);
for(var a=0;a<q.length;a++){
var L=q[a].level,same=q.filter(function(p){return p.level===L;});
if(same.length>=N)return take(same,N);
if(!S.mix)continue;
var need=N-same.length;if(S.cap&&need>S.cap)continue;
var oth=q.filter(function(p){return p.level!==L;}).map(function(p,i){return{p:p,i:i,d:Math.abs(p.level-L)};}).sort(function(x,y){return x.d-y.d||x.i-y.i;}).map(function(x){return x.p;});
if(oth.length>=need)return same.concat(oth.slice(0,need));
}
return null;
}
function cnt(p,k,id){return(p[k]&&p[k][id])||0;}
function sx(p){return p.sex;}
function split(f){
var opts=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]],best=null;
opts.forEach(function(o){
var A=o[0],B=o[1],c=Math.abs(f[A[0]].level+f[A[1]].level-f[B[0]].level-f[B[1]].level)*10;
c+=3*(cnt(f[A[0]],"par",f[A[1]].id)+cnt(f[B[0]],"par",f[B[1]].id));
A.forEach(function(i){B.forEach(function(j){c+=cnt(f[i],"opp",f[j].id);});});
(S.partnerRequests||[]).forEach(function(r){var ids=r.ids||(r.a!==undefined?[r.a,r.b]:[]);if(ids.length===2){var x=f.findIndex(function(p){return p.id===ids[0];}),y=f.findIndex(function(p){return p.id===ids[1];});if(x>-1&&y>-1&&((A.indexOf(x)>-1)!==(A.indexOf(y)>-1)))c+=10000;}});


if(S.mixed)[A,B].forEach(function(t){var x=sx(f[t[0]]),y=sx(f[t[1]]);if(x&&y&&x===y)c+=100;});
c+=Math.random()*.9;if(!best||c<best.c)best={c:c,A:A,B:B};
});
return{t1:best.A.map(function(i){return f[i].id;}),t2:best.B.map(function(i){return f[i].id;})};
}
function make(g){g.forEach(function(p){p.top=0;});if(!S.single){var ids=g.map(function(p){return p.id;});S.partnerRequests=(S.partnerRequests||[]).filter(function(r){var req=r.ids||(r.a!==undefined?[r.a,r.b]:[]);return !(req.length===4&&req.every(function(id){return ids.indexOf(id)>-1;}));});}var m=S.single?{t1:[g[0].id],t2:[g[1].id]}:split(g);m.t=null;return m;}
function start(i){var g=pickGame(queue());if(!g)return false;S.matches[i]=make(g);return true;}
function fill(){for(var i=0;i<S.courts;i++)if(i!==S.cx.courtIndex&&!S.matches[i])start(i);}
function bump(p,k,id){p[k]=p[k]||{};p[k][id]=(p[k][id]||0)+1;}
function sz(){return S.cx.single?1:2;}
function T(id){return S.cx.teams.filter(function(t){return t.id===id;})[0];}
function cxIds(){var c=S.cx,ids=[];function add(t){if(t)ids.push(t);}
c.cg.forEach(function(g){if(g){add(g.a);add(g.b);}});c.king.forEach(function(k){if(k)add(k.team);});c.q4.forEach(add);c.ser.forEach(function(r){if(!r.done){add(r.a);add(r.b);}});return ids;}
function cxQueue(){var b={};cxIds().forEach(function(i){b[i]=1;});return S.cx.teams.filter(function(t){return!b[t.id];}).sort(function(a,b){return a.at-b.at;});}
function cxTeamFree(id){var t=T(id),b=busy();return !!t&&(t.playerIds||[]).every(function(pid){return!b[pid];});}
function tn(id){return T(id)?"Team "+id:"?";}
function tp(id){var t=T(id);return t?tn(id)+" ("+t.pl.join(" & ")+")":"?";}
function say(m){var c=S.cx;c.msg=m;c.log.unshift(m);c.log=c.log.slice(0,6);}
function back(id){var t=T(id);if(t)t.at=++S.seq;}
function returnChallengeTeamToOpenPlay(id){var t=T(id);if(!t)return;(t.playerIds||[]).forEach(function(pid){var p=P(pid);if(p&&!p.rest){var top=S.players.reduce(function(m,x){return Math.max(m,x.top||0);},0)+1;p.top=top;S.seq=Math.max(S.seq,top);}});S.cx.teams=S.cx.teams.filter(function(x){return x.id!==id;});}
function cxReset(){var c=S.cx;c.cg=[];c.king=[];for(var i=0;i<c.courts;i++){c.cg.push(null);c.king.push(null);}c.q4=[];c.ser=[];c.champ=null;c.phase="play";c.msg="";c.log=[];}
function cxTarget(g){var c=S.cx;return g.s>=0?(c.phase==="semi"?c.ss:c.sf):(c.type==="king"?c.sk:c.se);}
function cxFill(){var c=S.cx,q=cxQueue().map(function(t){return t.id;});
for(var i=0;i<c.courts;i++){if(c.cg[i])continue;
if(c.phase==="play"){if(c.type==="tour"&&c.q4.length>=4)continue;var k=c.king[i];
if(k){if(q.length&&cxTeamFree(q[0]))c.cg[i]={a:k.team,b:q.shift(),t:null,s:-1};}
else if(q.length>=2&&cxTeamFree(q[0])&&cxTeamFree(q[1]))c.cg[i]={a:q.shift(),b:q.shift(),t:null,s:-1};}
else{for(var j=0;j<c.ser.length;j++){var r=c.ser[j];if(!r.done&&!r.on){r.on=true;c.cg[i]={a:r.a,b:r.b,t:null,s:j};break;}}}}}
function cxAdvance(){var c=S.cx;if(c.phase==="play"&&c.type==="tour"&&c.q4.length>=4&&!c.cg.some(Boolean)){
c.king.forEach(function(k){if(k)back(k.team);});c.king=c.king.map(function(){return null;});var q=c.q4;c.q4=[];
c.ser=[{a:q[0],b:q[3],wa:0,wb:0,need:c.ws,done:false,on:false},{a:q[1],b:q[2],wa:0,wb:0,need:c.ws,done:false,on:false}];c.phase="semi";
say("Semifinals: "+tn(q[0])+" vs "+tn(q[3])+", and "+tn(q[1])+" vs "+tn(q[2]));}}
function cxRecord(ci,w){var c=S.cx,g=c.cg[ci];if(!g)return;
if(w!==1&&w!==2){c.msg="Choose which team won.";return;}
var win=w===1?g.a:g.b,lose=w===1?g.b:g.a;
[g.a,g.b].forEach(function(id){var t=T(id);t.g=(t.g||0)+1;if(id===win)t.w=(t.w||0)+1;});
if(g.t){var st=S.cst["x"+c.courtIndex]||(S.cst["x"+c.courtIndex]={n:0,ms:0,last:0}),dt=Date.now()-g.t;st.n++;st.ms+=dt;st.last=dt;}
c.cg[ci]=null;
if(g.s>=0){var r=c.ser[g.s];r.on=false;if(w===1)r.wa++;else r.wb++;
if(r.wa>=r.need||r.wb>=r.need){r.done=true;var rw=r.wa>=r.need?r.a:r.b,rl=r.wa>=r.need?r.b:r.a;r.winner=rw;returnChallengeTeamToOpenPlay(rl);
if(c.phase==="semi"){say("Semifinal won by "+tn(rw)+"!");if(c.ser.every(function(x){return x.done;})){c.ser=[{a:c.ser[0].winner,b:c.ser[1].winner,wa:0,wb:0,need:c.wf,done:false,on:false}];c.phase="final";say("Finals: "+tn(c.ser[0].a)+" vs "+tn(c.ser[0].b));}}
else{c.phase="done";c.champ=rw;returnChallengeTeamToOpenPlay(rl);say("Champions: "+tp(rw)+"!");}}
else say("Series: "+tn(r.a)+" "+r.wa+" wins - "+r.wb+" wins "+tn(r.b));}
else{var k=c.king[ci],streak=(k&&w===1)?k.streak+1:1,need=c.type==="king"?c.wk:c.we;returnChallengeTeamToOpenPlay(lose);
if(streak>=need){c.king[ci]=null;
if(c.type==="king"){back(win);say(tp(win)+" are the winners with "+need+" wins in a row!");}
else{c.q4.push(win);say(tn(win)+" advance to the semifinals ("+c.q4.length+"/4)! ");}}
else{c.king[ci]={team:win,streak:streak};say(tn(win)+" win ("+streak+"/"+need+" in a row).");}}
cxAdvance();cxFill();}
function renderCx(){var c=S.cx,n=sz(),q=cxQueue(),h="";
function nf(l,k){return fr(l,'<input type="number" min="1" data-n="'+k+'" value="'+c[k]+'">');}
var courtOpts='';for(var ci=0;ci<S.courts;ci++)courtOpts+='<option value="'+ci+'"'+(ci===c.courtIndex?' selected':'')+'>Court '+(ci+1)+'</option>';
h+=fr("Use court",'<select id="challengeCourt" data-n="courtIndex">'+courtOpts+'</select>');
h+=fr("Game type",seg("single",[["0","Doubles"],["1","Singles"]],c.single?"1":"0"));
h+=fr("Challenge type",seg("type",[["king","King of the courts"],["tour","Tournament style"]],c.type));
if(c.type==="king")h+=nf("Wins to be the winners","wk");
else h+=nf("Wins in a row to reach semifinals","we")+nf("Semifinal wins needed","ws")+nf("Finals wins needed","wf");
var chosen=window.challengePlayerPick||[];var eligible=queue();
h+='<div class="team-picker"><b>Add a challenge team</b><p class="hint">Search for Open Play players by name and add them one at a time ('+chosen.length+'/'+n+'). Players already playing or reserved for Challenge Court are not available.</p><div class="row"><input type="text" id="challengePlayerSearch" list="challengePlayerNames" placeholder="Type to search player name" autocomplete="off" aria-label="Search Open Play players"><datalist id="challengePlayerNames">'+eligible.filter(function(p){return chosen.indexOf(p.id)<0;}).map(function(p){return'<option value="'+esc(p.name)+'"></option>';}).join('')+'</datalist><button class="sm" data-q="pick">Add player</button></div><div class="picked-players">'+(chosen.length?chosen.map(function(id){var p=P(id);return p?'<span class="picked-player">'+esc(p.name)+' <button class="sm" data-q="unpick:'+id+'" aria-label="Remove '+esc(p.name)+'">×</button></span>':'';}).join(''):'<span class="meta">No players added to this team yet.</span>')+'</div><div class="row"><button class="pri" data-q="add"'+(chosen.length===n?'':' disabled')+'>Add team ('+chosen.length+'/'+n+')</button></div></div>';
h+='<div class="row" style="margin-top:12px"><button class="sm" data-q="reset">Restart challenge</button><span class="meta">Changing courts or type restarts it. Changing game type clears the teams.</span></div>';
$("cset").innerHTML=h;
$("cmsg").innerHTML=c.champ?'<div class="ann">Champions: '+esc(tp(c.champ))+'</div>':c.msg?'<div class="ann">'+esc(c.msg)+'</div>':"";
function team(id,x){var t=T(id);return'<div class="team"><span class="meta">'+x+'</span><b>'+esc(tn(id))+'</b><span class="meta">'+esc(t.pl.join(" & "))+'</span></div>';}
var out=c.type==="tour"?'<p class="meta">'+(c.phase==="play"?"Qualifying: "+c.q4.length+"/4 teams in the semifinals":c.phase==="semi"?"Semifinals":c.phase==="final"?"Finals":"Tournament finished")+'</p>':"";
for(var i=0;i<1;i++){var g=c.cg[i],k=c.king[i],s0=S.cst["x"+c.courtIndex],big,inner;
big=g&&g.t?'<div class="big"><span class="tm" data-t="'+g.t+'"></span><span class="meta">game time, running</span></div>':g?'<div class="big idle"><span>0:00</span><span class="meta">timer not started</span><button class="pri sm" data-q="start:'+i+'">Start timer</button></div>':'<div class="big idle"><span>'+(s0&&s0.n?fm(s0.last):"0:00")+'</span><span class="meta">'+(s0&&s0.n?"last game, stopped":"no game yet")+'</span></div>';
if(g){var r=g.s>=0?c.ser[g.s]:null,need=c.type==="king"?c.wk:c.we,lab=r?(c.phase==="semi"?"Semifinal":"Final")+" \u00b7 "+r.wa+" wins - "+r.wb+" wins, first to "+r.need:(c.type==="king"?"King of the court":"Elimination")+(k?" \u00b7 "+k.streak+"/"+need+" in a row":"");
inner='<p class="meta">'+lab+'.</p><div class="teams">'+team(g.a,k&&k.team===g.a?"King team":"Team 1")+'<span class="vs">vs</span>'+team(g.b,"Team 2")+'</div><p class="hint">Which team won?</p><div class="row"><button class="pri" data-q="rec:'+i+':1">'+esc(tn(g.a))+' won</button><button class="pri" data-q="rec:'+i+':2">'+esc(tn(g.b))+' won</button></div>';}
else inner='<p class="meta">'+(c.phase==="done"?"Challenge finished.":k?"Waiting for a challenger team.":"Waiting for 2 teams.")+'</p>';
out+='<div class="court"><h3><span>Challenge Court · Court '+(c.courtIndex+1)+'</span><span class="meta">'+(g?"Playing":"Free")+'</span></h3>'+big+inner+cs("x"+c.courtIndex)+'</div>';}
$("chcourt").innerHTML=out;
var inf="";
if(c.q4.length)inf+='<p class="meta"><b>Through to the semifinals:</b> '+c.q4.map(function(t){return esc(tn(t));}).join("; ")+'</p>';
if(c.ser.length)inf+='<ul class="q">'+c.ser.map(function(r,j){return'<li><b>'+(c.ser.length===2?"Semifinal "+(j+1):"Final")+':</b> '+esc(tn(r.a))+' vs '+esc(tn(r.b))+' \u00b7 '+r.wa+' wins - '+r.wb+' wins'+(r.done?' \u00b7 winner '+esc(tn(r.winner)):'')+'</li>';}).join("")+'</ul>';
if(c.log.length)inf+='<p class="meta" style="margin-top:10px"><b>Announcements</b></p><ul class="q">'+c.log.map(function(m){return'<li class="meta">'+esc(m)+'</li>';}).join("")+'</ul>';
$("cinfo").innerHTML=inf;
$("chq").innerHTML=q.length?q.map(function(t,i){return'<li><span class="n">'+(i+1)+'</span><b>'+esc(tn(t.id))+'</b><span class="meta">'+esc(t.pl.join(" & "))+' \u00b7 '+(t.w||0)+'W-'+((t.g||0)-(t.w||0))+'L</span><button class="sm" data-q="rm:'+t.id+'">Remove</button></li>';}).join(""):'<li class="meta">No teams waiting.</li>';}
function route(){
for(var i=0;i<S.courts;i++){if(i===S.cx.courtIndex||S.matches[i])continue;
var h=S.hold.w.length>=2?S.hold.w:S.hold.l.length>=2?S.hold.l:null;
if(h)S.matches[i]={t1:h.shift(),t2:h.shift(),t:null};}
if(!S.matches.slice(0,S.courts).some(Boolean))S.hold={w:[],l:[]};
if(!S.hold.w.length&&!S.hold.l.length&&S.auto!==false)fill();
}
function finish(ci,w,sa,sb){
var m=S.matches[ci];if(!m)return;
if(!S.single){[m.t1,m.t2].forEach(function(t){bump(P(t[0]),"par",t[1]);bump(P(t[1]),"par",t[0]);});}
m.t1.forEach(function(a){m.t2.forEach(function(b){bump(P(a),"opp",b);bump(P(b),"opp",a);});});
m.t1.concat(m.t2).forEach(function(id){var p=P(id),t1=m.t1.indexOf(id)>-1;
p.games++;p.since=++S.seq;p.tie=Math.random();
if(w){if((w===1)===t1)p.wins=(p.wins||0)+1;p.pf=(p.pf||0)+(t1?sa:sb);p.pa=(p.pa||0)+(t1?sb:sa);}});
S.played++;S.matches[ci]=null;if(m.t){var cc=S.cst[ci]||(S.cst[ci]={n:0,ms:0,last:0}),dd=Date.now()-m.t;cc.n++;cc.ms+=dd;cc.last=dd;}
if(S.style==="wvw"&&w){S.hold.w.push(w===1?m.t1:m.t2);S.hold.l.push(w===1?m.t2:m.t1);}
route();
}
function addP(n,l,s){
var cr=0;if(S.played){var mx=maxE(),mn=minE();cr=S.late==="arrive"?mn:S.late==="half"?Math.floor(mx/2):0;}
S.players.push({id:S.id++,name:n,level:l,sex:s,games:0,credit:cr,wins:0,pf:0,pa:0,since:++S.seq,tie:Math.random(),rest:false});
}
function lc(l){var t=Math.ceil(S.nl/3);return l<=t?"l1":l>S.nl-t?"l3":"l2";}
function lvl(l){return'<span class="chip '+lc(l)+'">'+LN[S.nl][l-1]+'</span>';}
function nm(p){var amb=S.show&&maxE()-eff(p)>=2&&!p.rest&&!p.ch;return'<b>'+esc(p.name)+'</b>'+(S.show?'<span class="gm'+(amb?" amber":"")+'">'+p.games+'</span>':"");}
function seg(k,o,c){return'<div class="seg">'+o.map(function(x){return'<button class="sm'+(String(c)===String(x[0])?" on":"")+'" data-s="'+k+'" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div>';}
function fr(l,h){return'<div class="fr"><span class="meta">'+l+'</span>'+h+'</div>';}
var YN=[[1,"On"],[0,"Off"]];
function yn(k){return seg(k,YN,S[k]?1:0);}
function renderSet(){
var h=fr("Event name",'<input type="text" id="en" maxlength="40" value="'+esc(S.name)+'" placeholder="Optional">');
h+=fr("Game type",seg("single",[[0,"Doubles"],[1,"Singles"]],S.single?1:0));
h+=fr("Courts",'<input type="number" id="cn" min="1" max="12" value="'+S.courts+'"><span class="meta">Type a number, then press Enter.</span>');
h+=fr("Levels",seg("nl",[[3,"3 levels"],[4,"4 levels"],[5,"5 levels"]],S.nl));
h+=fr("Match players",seg("match",[["level","By level"],["all","All levels together"]],S.match));
if(S.match==="level"){h+=fr("Mix levels when short",yn("mix"));
if(S.mix)h+=fr("Other levels per game",seg("cap",[[1,"1"],[2,"2"],[0,"Unlimited"]],S.cap));}
h+=fr("Queue style",seg("style",[["fair","Fair rotation"],["wvw","Winners vs winners"]],S.style));
h+=fr("After a game ends",seg("auto",[[1,"Auto-fill next game"],[0,"I’ll choose players"]],S.auto!==false?1:0));
h+=fr("Late arrivals",seg("late",[["arrive","Play from arrival"],["half","Catch up halfway"],["full","Catch up fully"]],S.late));
if(!S.single)h+=fr("Mixed doubles",yn("mixed"));
h+=fr("Record winners",S.style==="wvw"?'<span class="meta">Always on with winners vs winners</span>':yn("rec"));
if(S.rec||S.style==="wvw")h+=fr("Record scores",yn("scores"));
h+=fr("Game to",seg("to",[[11,"11"],[15,"15"],[21,"21"]],S.to))+fr("Finish",seg("deuce",[[1,"Deuce (win by 2)"],[0,"Sudden death"]],S.deuce?1:0));
h+=fr("Time limit (min)",'<input type="number" id="lim" min="0" max="90" value="'+S.limit+'"><span class="meta">0 = off. Games past the limit turn red.</span>');
h+=fr("Games beside names",yn("show"));
$("set").innerHTML=h;
}
var pick=null;
function pkHtml(i,q,N){var candidates=(function(){var m=S.matches[i];return(m?m.t1.concat(m.t2).map(P):[]).concat(q);})().filter(Boolean);var chosen=pick.sel.map(P).filter(Boolean);var remaining=candidates.filter(function(p){return pick.sel.indexOf(p.id)<0;});return'<div class="pk"><span class="meta">Search and add '+N+' players for this court ('+pick.sel.length+'/'+N+').</span><div class="row"><input type="text" id="courtPlayerSearch" list="courtPlayerNames" placeholder="Type to search player name" autocomplete="off" aria-label="Search players for this court"><datalist id="courtPlayerNames">'+remaining.map(function(p){return'<option value="'+esc(p.name)+'"></option>';}).join('')+'</datalist><button class="sm" data-padd="'+i+'">Add player</button></div><div class="picked-players">'+(chosen.length?chosen.map(function(p){return'<span class="picked-player">'+esc(p.name)+' <button class="sm" data-prm="'+p.id+'" aria-label="Remove '+esc(p.name)+'">×</button></span>';}).join(''):'<span class="meta">No players selected yet.</span>')+'</div><div class="row"><button class="pri" data-pgo="'+i+'"'+(pick.sel.length===N?'':' disabled')+'>Start with selected ('+pick.sel.length+'/'+N+')</button><button class="sm" data-pcx="1">Cancel</button></div></div>';}
function sig(c){var m=S.matches[c];return m?m.t1.concat(m.t2).join():"";}
function render(){if(pick&&pick.sig!==sig(pick.ci))pick=null;syncChallengeMenu();
S.rec=S.rec||S.style==="wvw";
renderSet();
$("ev").textContent=S.name||"Add everyone, pick a level for each player, and let the app rotate and match them.";
$("lv").innerHTML=LN[S.nl].map(function(n,i){return'<option value="'+(i+1)+'"'+(i===Math.floor((S.nl-1)/2)?" selected":"")+'>'+n+'</option>';}).join("");
$("sx").style.display=S.mixed&&!S.single?"":"none";
var b=busy(),reserved=cxReserved();
var rosterTerm=(window.masterPlayerSearch||"").toLowerCase();
var visiblePlayers=S.players.filter(function(p){return p.name.toLowerCase().indexOf(rosterTerm)>-1;});
$("plist").innerHTML=S.players.length?(visiblePlayers.length?visiblePlayers.map(function(p){
var canPromote=!p.rest&&!b[p.id]&&!reserved[p.id]&&queue().some(function(x){return x.id===p.id;});
var status=b[p.id]===1?" · playing":b[p.id]?" · next up":reserved[p.id]?" · Challenge Court reserved":p.rest?" · resting":"";
return'<li class="pl'+(p.rest?" rest":"")+'"><b>'+esc(p.name)+'</b>'+lvl(p.level)+(p.sex?'<span class="meta">'+(p.sex==="M"?"Man":"Woman")+'</span>':"")+ '<span class="meta">'+p.games+' game'+(p.games===1?"":"s")+status+'</span>'+(canPromote?'<button class="sm" data-roster-up="'+p.id+'">Move up</button>':"")+'<button class="sm" data-a="rest" data-i="'+p.id+'">'+(p.rest?"Return":"Rest")+'</button><button class="sm" data-a="del" data-i="'+p.id+'" aria-label="Remove '+esc(p.name)+'">Remove</button></li>';
}).join(""):'<li class="meta">No players match your search.</li>'):'<li class="meta">No players yet. Add players or demo players.</li>';
var q=queue(),N=S.single?2:4;
function tm(t,n){return'<div class="team"><span class="meta">Team '+n+'</span>'+t.map(function(id){var p=P(id);return'<span>'+nm(p)+' '+lvl(p.level)+'</span>';}).join("")+'</div>';}
$("courts").innerHTML=S.matches.slice(0,S.courts).map(function(m,i){if(i===S.cx.courtIndex)return "";
var inner;
if(m){inner='<div class="teams">'+tm(m.t1,1)+'<span class="vs">vs</span>'+tm(m.t2,2)+'</div>';
if(S.rec){if(S.scores)inner+='<div class="row" style="margin-bottom:8px"><input type="number" id="sa'+i+'" min="0" placeholder="Team 1 score"><input type="number" id="sb'+i+'" min="0" placeholder="Team 2 score"></div>';
inner+='<div class="row"><button class="pri" data-f="'+i+'" data-w="1">Team 1 won</button><button class="pri" data-f="'+i+'" data-w="2">Team 2 won</button><button class="sm" data-x="'+i+'">Redraw</button></div>';}
else inner+='<button class="pri" data-f="'+i+'" data-w="0">Game done</button> <button class="sm" data-x="'+i+'">Redraw</button>';
if(S.scores)inner+='<p class="hint">Game to '+S.to+(S.deuce?", win by 2":", sudden death")+'.</p>';
if(!m.t)inner+='<div class="row" style="margin-top:8px"><button class="sm" data-pk="'+i+'">Change players</button></div>'+(pick&&pick.ci===i?pkHtml(i,q,N):"");}
else inner='<p class="meta">'+(S.hold.w.length+S.hold.l.length?"Waiting for winners from another court.":q.length<N?"Needs "+N+" waiting players.":"Ready to start.")+'</p><div class="row"><button data-s0="'+i+'"'+(q.length<N?" disabled":"")+'>Auto-pick players</button><button class="pri" data-pk="'+i+'"'+(q.length<N?" disabled":"")+'>Choose players</button></div>'+(pick&&pick.ci===i?pkHtml(i,q,N):"");
var c0=S.cst[i],big=m&&m.t?'<div class="big"><span class="tm" data-t="'+m.t+'"></span><span class="meta">game time, running</span></div>':m?'<div class="big idle"><span>0:00</span><span class="meta">timer not started</span><button class="pri sm" data-st="'+i+'">Start timer</button></div>':'<div class="big idle"><span>'+(c0&&c0.n?fm(c0.last):"0:00")+'</span><span class="meta">'+(c0&&c0.n?"last game, stopped":"no game yet")+'</span></div>';
var openCourts=[];for(var oi=0;oi<S.courts;oi++)if(oi!==S.cx.courtIndex)openCourts.push(oi);
var slot=openCourts.indexOf(i),firstGroup=slot<0?[]:q.slice(slot*2*N,slot*2*N+N),secondGroup=slot<0?[]:q.slice(slot*2*N+N,slot*2*N+2*N);
function nextList(group,label){return'<div class="next-group"><b>'+label+'</b>'+(group.length?'<ol>'+group.map(function(p){return'<li>'+nm(p)+lvl(p.level)+'</li>';}).join('')+'</ol>':'<p class="meta">No players currently queued.</p>')+'</div>';}
var nextHtml='<div class="court-next"><b>Next players for Court '+(i+1)+'</b>'+nextList(firstGroup,'Next waiting team')+nextList(secondGroup,'Second waiting team')+'</div>';
return'<div class="court"><h3><span>Court '+(i+1)+'</span><span class="meta">'+(m?"Playing":"Free")+'</span></h3>'+big+inner+nextHtml+cs(i)+'</div>';
}).join("");
var queueTerm=(window.waitingQueueSearch||"").toLowerCase(),visibleQueue=q.filter(function(p){return p.name.toLowerCase().indexOf(queueTerm)>-1;});
$("queue").innerHTML=visibleQueue.length?visibleQueue.map(function(p){var i=q.indexOf(p);return'<li><span class="n">'+(i+1)+'</span>'+nm(p)+lvl(p.level)+'</li>';}).join(''):q.length?'<li class="meta">No matching players.</li>':'<li class="meta">Nobody waiting.</li>';
["partnerFromNames","partnerWithNames","partnerThirdNames","partnerFourthNames"].forEach(function(id){var dl=$(id);if(dl)dl.innerHTML=q.map(function(p){return'<option value="'+esc(p.name)+'"></option>';}).join('');});
var reqList=$("partnerRequests");if(reqList)reqList.innerHTML=(S.partnerRequests||[]).map(function(r,i){var ids=r.ids||(r.a!==undefined?[r.a,r.b]:[]),names=ids.map(P).filter(Boolean).map(function(p){return esc(p.name);});return names.length===ids.length?'<li><b>'+names.join(' + ')+'</b><span class="meta"> · '+(ids.length===4?'4-player group':'2-player pair')+'</span><button class="sm" data-partner-rm="'+i+'">Remove</button></li>':'';}).join('')||'<li class="meta">No partner or group requests yet.</li>';
var queueSearch=$("queueSearch");if(queueSearch)queueSearch.value=window.waitingQueueSearch||"";
var masterSearch=$("playerSearch");if(masterSearch)masterSearch.value=window.masterPlayerSearch||"";
renderCx();
$("stsec").style.display=S.rec?"":"none";
$("stand").innerHTML=S.players.filter(function(p){return p.games;}).sort(function(a,b){return(b.wins||0)-(a.wins||0)||((b.pf-b.pa)-(a.pf-a.pa))||a.name.localeCompare(b.name);}).map(function(p,i){return'<li><span class="n">'+(i+1)+'</span><b>'+esc(p.name)+'</b>'+lvl(p.level)+'<span class="meta">'+(p.wins||0)+'W-'+(p.games-(p.wins||0))+'L'+(S.scores?" · "+(p.pf-p.pa>0?"+":"")+(p.pf-p.pa):"")+'</span></li>';}).join("")||'<li class="meta">No games finished yet.</li>';
save();tick();
}
function fm(ms){var s=Math.round(ms/1000),m=Math.floor(s/60),r=s%60;return m+":"+(r<10?"0":"")+r;}
function cs(i){var c=S.cst[i];return'<p class="hint">'+(c&&c.n?c.n+' game'+(c.n===1?"":"s")+' played · last '+fm(c.last)+' · average '+fm(c.ms/c.n)+' · total '+fm(c.ms):"No finished games on this court yet.")+'</p>';}
function tick(){document.querySelectorAll(".tm").forEach(function(e){var s=Math.max(0,Math.floor((Date.now()-e.dataset.t)/1000)),m=Math.floor(s/60),r=s%60;e.textContent=m+":"+(r<10?"0":"")+r;e.className="tm"+(S.limit>0&&s>S.limit*60?" over":"");});}
setInterval(tick,1000);
$("set").onclick=function(e){
var b=e.target.closest("button");if(!b||!b.dataset.s)return;var k=b.dataset.s,v=b.dataset.v;
S[k]=NUM.indexOf(k)>-1?+v:BOOL.indexOf(k)>-1?v==="1":v;
if(k==="courts"){while(S.matches.length<S.courts)S.matches.push(null);}
if(k==="nl")S.players.forEach(function(p){p.level=Math.min(p.level,S.nl);});
if(k==="single"&&S.single)S.mixed=false;
if(k==="rec"&&!S.rec)S.scores=false;
render();
};
$("set").oninput=function(e){if(e.target.id==="en"){S.name=e.target.value;$("ev").textContent=S.name||"Add everyone, pick a level for each player, and let the app rotate and match them.";save();}
if(e.target.id==="lim"){S.limit=Math.max(0,+e.target.value||0);save();tick();}};
$("set").onchange=function(e){if(e.target.id==="cn"){var n=Math.max(1,Math.min(12,Math.floor(+e.target.value)||S.courts));S.courts=n;while(S.matches.length<n)S.matches.push(null);S.matches=S.matches.slice(0,n);render();}};
$("add").onclick=function(){var n=$("nm").value.trim();if(!n)return;addP(n,+$("lv").value,S.mixed?$("sx").value:"");$("nm").value="";$("nm").focus();render();};
$("nm").onkeydown=function(e){if(e.key==="Enter")$("add").click();};
$("demo").onclick=function(){["Ana","Ben","Carla","Dan","Ella","Fred","Gina","Hugo","Ivy","Jake","Kara","Leo"].forEach(function(n,i){addP(n+" (demo)",i%S.nl+1,i%2?"M":"W");});render();};
$("plist").onclick=function(e){
var b=e.target.closest("button");if(!b)return;
if(b.dataset.rosterUp){if(promotePlayer(b.dataset.rosterUp))render();return;}
var id=+b.dataset.i,p=P(id);
if(b.dataset.a==="rest"&&p){if(busy()[id])return;p.rest=!p.rest;if(!p.rest){p.credit+=Math.max(0,minE()-eff(p));p.since=++S.seq;}}
if(b.dataset.a==="del"){S.matches=S.matches.map(function(m){return m&&m.t1.concat(m.t2).indexOf(id)>-1?null:m;});S.hold.w=S.hold.w.filter(function(t){return t.indexOf(id)<0;});S.hold.l=S.hold.l.filter(function(t){return t.indexOf(id)<0;});S.players=S.players.filter(function(x){return x.id!==id;});S.partnerRequests=(S.partnerRequests||[]).filter(function(r){var ids=r.ids||(r.a!==undefined?[r.a,r.b]:[]);return ids.indexOf(id)<0;});}
render();
};
$("courts").onclick=function(e){
var b=e.target.closest("button");if(!b)return;
if(b.dataset.f){var i=+b.dataset.f,a=$("sa"+i),c=$("sb"+i);finish(i,+b.dataset.w,a?+a.value||0:0,c?+c.value||0:0);}
if(b.dataset.s0)start(+b.dataset.s0);
if(b.dataset.st&&S.matches[+b.dataset.st])S.matches[+b.dataset.st].t=Date.now();
if(b.dataset.pk){var pc=+b.dataset.pk,pm=S.matches[pc];pick={ci:pc,sel:pm?pm.t1.concat(pm.t2):[],sig:sig(pc)};}
if(b.dataset.pcx)pick=null;
if(b.dataset.padd&&pick){var field=$("courtPlayerSearch"),term=field?field.value.trim().toLowerCase():"",courtPlayers=(function(){var m=S.matches[pick.ci];return(m?m.t1.concat(m.t2).map(P):[]).concat(queue());})().filter(Boolean),match=courtPlayers.filter(function(p){return p.name.toLowerCase()===term;})[0],need=S.single?2:4;if(!term){window.alert("Type a player name first.");}else if(!match){window.alert("Choose a player from the suggestions.");}else if(pick.sel.indexOf(match.id)>-1){window.alert("That player is already selected.");}else if(pick.sel.length>=need){window.alert("This court already has enough players.");}else pick.sel.push(match.id);}
if(b.dataset.prm&&pick)pick.sel=pick.sel.filter(function(pid){return pid!==+b.dataset.prm;});
if(b.dataset.pgo&&pick&&pick.sel.length===(S.single?2:4)){S.matches[+b.dataset.pgo]=make(pick.sel.map(P));pick=null;}
if(b.dataset.x){var j=+b.dataset.x;S.matches[j]=null;start(j);}
render();
};
$("courts").onkeydown=function(e){if(e.target.id==="courtPlayerSearch"&&e.key==="Enter"){e.preventDefault();var addButton=$("courts").querySelector("[data-padd]");if(addButton)addButton.click();}};
if($("playerSearch"))$("playerSearch").oninput=function(e){window.masterPlayerSearch=e.target.value;render();};
$("queueSearch").oninput=function(e){window.waitingQueueSearch=e.target.value;var term=window.waitingQueueSearch.toLowerCase(),items=queue().filter(function(p){return p.name.toLowerCase().indexOf(term)>-1;}),all=queue();$("queue").innerHTML=items.length?items.map(function(p){var i=all.indexOf(p);return'<li><span class="n">'+(i+1)+'</span>'+nm(p)+lvl(p.level)+'</li>';}).join(''):all.length?'<li class="meta">No matching players.</li>':'<li class="meta">Nobody waiting.</li>';};

$("partnerAdd").onclick=function(){var fields=["partnerFrom","partnerWith","partnerThird","partnerFourth"].map(function(id){return $(id);}),names=fields.map(function(f){return f.value.trim().toLowerCase();}).filter(Boolean),q=queue(),chosen=names.map(function(n){return q.filter(function(p){return p.name.toLowerCase()===n;})[0];});if(S.single){window.alert("Group requests are for doubles games.");return;}if(names.length!==2&&names.length!==4){window.alert("Add either 2 players or all 4 players. Player 3 and Player 4 are optional for a pair.");return;}if(chosen.some(function(p){return !p;})){window.alert("Choose every player from the waiting-list suggestions.");return;}var ids=chosen.map(function(p){return p.id;});if(ids.some(function(id,i){return ids.indexOf(id)!==i;})){window.alert("Each player must be different.");return;}if((S.partnerRequests||[]).some(function(r){var old=r.ids||(r.a!==undefined?[r.a,r.b]:[]);return old.some(function(id){return ids.indexOf(id)>-1;});})){window.alert("One of these players already belongs to a request.");return;}S.partnerRequests.push({ids:ids});fields.forEach(function(f){f.value="";});render();};
$("partnerRequests").onclick=function(e){var b=e.target.closest("button");if(!b||b.dataset.partnerRm===undefined)return;S.partnerRequests.splice(+b.dataset.partnerRm,1);render();};
$("queue").onclick=function(){};
$("chsec").onclick=function(e){var b=e.target.closest("button");if(!b)return;var c=S.cx,d=b.dataset;c.msg="";
if(d.s){if(d.s==="single"){c.single=d.v==="1";c.teams=[];}else c[d.s]=d.v;cxReset();}
var q=(d.q||"").split(":"),id=+q[1];
if(q[0]==="reset")cxReset();
if(q[0]==="pick"){var field=$("challengePlayerSearch"),term=field?field.value.trim().toLowerCase():"",available=queue(),match=available.filter(function(p){return p.name.toLowerCase()===term;})[0];
if(!term)c.msg="Type a player name first.";
else if(!match)c.msg="Choose a name from the available Open Play players.";
else{var selected=window.challengePlayerPick||(window.challengePlayerPick=[]);if(selected.indexOf(match.id)>-1)c.msg="That player is already selected.";else if(selected.length>=sz())c.msg="This team already has enough players.";else{selected.push(match.id);c.msg="";}}}
if(q[0]==="unpick"){var removeId=+q[1],selected=window.challengePlayerPick||(window.challengePlayerPick=[]);window.challengePlayerPick=selected.filter(function(pid){return pid!==removeId;});}
if(q[0]==="add"){var ids=(window.challengePlayerPick||[]).slice(0,sz()),people=ids.map(P).filter(Boolean),stillEligible=queue().map(function(p){return p.id;});
if(people.length!==sz())c.msg="Add the required number of players to the team.";
else if(ids.some(function(pid){return stillEligible.indexOf(pid)<0;}))c.msg="One or more selected players are no longer available.";
else{c.teams.push({id:c.tid++,pl:people.map(function(p){return p.name;}),playerIds:ids,at:++S.seq,w:0,g:0});window.challengePlayerPick=[];}}
if(q[0]==="start"&&c.cg[id])c.cg[id].t=Date.now();
if(q[0]==="rec")cxRecord(+q[1],+q[2]);
if(q[0]==="rm"){if(cxIds().indexOf(id)>-1)cxReset();c.teams=c.teams.filter(function(x){return x.id!==id;});}
cxFill();render();};
$("chsec").onchange=function(e){var k=e.target.dataset.n;if(!k)return;var c=S.cx;if(k==="courtIndex"){var next=Math.max(0,Math.min(S.courts-1,+e.target.value||0));if(S.matches[next]){c.msg="Finish the Open Play game on Court "+(next+1)+" before assigning it to Challenge Court.";render();return;}c.courtIndex=next;cxReset();}else{var v=Math.max(1,Math.floor(+e.target.value)||1);if(k==="courts"){c.courts=1;cxReset();}else c[k]=v;}cxFill();render();};

$("fill").onclick=function(){fill();render();};
var armed=false;
$("reset").onclick=function(){
if(!armed){armed=true;$("reset").textContent="Tap again to erase all players";setTimeout(function(){armed=false;$("reset").textContent="Reset everything";},4000);return;}
S.players=[];S.matches=S.matches.map(function(){return null;});S.hold={w:[],l:[]};S.cx.teams=[];cxReset();S.cst={};S.seq=0;S.id=1;S.played=0;armed=false;$("reset").textContent="Reset everything";render();
};
if(!S.cx.teams){S.cx.teams=[];S.cx.tid=1;cxReset();}if(S.cx.courtIndex==null)S.cx.courtIndex=0;if(S.cx.courts!==1){S.cx.courts=1;cxReset();}S.cx.courtIndex=Math.min(S.courts-1,S.cx.courtIndex);if(S.matches[S.cx.courtIndex]){var freeCourt=S.matches.findIndex(function(m,i){return i<S.courts&&!m;});if(freeCourt>=0)S.cx.courtIndex=freeCourt;}window.challengePlayerPick=[];
function syncChallengeMenu(){var sel=$("menuCourt");if(!sel)return;sel.innerHTML=Array.from({length:S.courts},function(_,i){return'<option value="'+i+'"'+(i===S.cx.courtIndex?' selected':'')+'>Court '+(i+1)+'</option>';}).join("");}
$("menuCourt").onchange=function(){var next=Math.max(0,Math.min(S.courts-1,+this.value||0));if(S.matches[next]){S.cx.msg="Finish the Open Play game on Court "+(next+1)+" before assigning it to Challenge Court.";render();return;}S.cx.courtIndex=next;cxReset();cxFill();render();};
$("menuStart").onclick=function(){var d=document.querySelector(".burger-menu");if(d)d.open=false;cxFill();render();$("chsec").scrollIntoView({behavior:"smooth",block:"start"});};

S.players.forEach(function(p){p.ch=false;});
render();
})();
