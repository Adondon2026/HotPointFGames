// Local profile + progressive shell. Existing game controls and rule code stay intact.
const liteGames={cards:'骗子牌',dice:'大话骰',draw:'你画我猜',ddz:'斗地主',chuanma:'四川麻将',army:'军棋',siege:'保卫子刊',ship:'保卫子滩 · 海战'};
let accountToken=localStorage.getItem('gh_account_token')||'',liteProfile=null,liteBusy=false;
const liteHTML=(id,html)=>{const el=document.createElement('div');el.id=id;el.innerHTML=html;return el};
const j=$('joinCard');document.body.dataset.view='join';j.innerHTML=`<div class="lite-hero"><div class="lite-kicker">HOTPOINT</div><h1>加入房间</h1></div><div id="liteSigned" class="lite-signed hidden"><strong id="liteSignedName"></strong><div class="muted" id="liteSignedStats"></div><button class="full green" id="liteResume" style="margin-top:12px">进入房间</button><button class="lite-link full" id="liteSwitch" style="margin-top:7px">切换账户</button></div><div id="liteLoginFields"><label class="lite-field" for="nameInput">昵称</label><input id="nameInput" maxlength="10" placeholder="你的昵称" autocomplete="username"><button class="full green" id="joinBtn" style="margin-top:12px">游客进入</button><div class="lite-login-divider"><button class="lite-link" id="liteAccountToggle">登录 / 注册</button></div><div id="liteAccountFields" class="hidden"><label class="lite-field" for="litePin">PIN（4～8 位数字）</label><input id="litePin" type="password" inputmode="numeric" maxlength="8" autocomplete="current-password" placeholder="输入本地账户 PIN"><div class="lite-login-actions"><button class="green" id="liteLogin">登录</button><button class="secondary" id="liteRegister">新建账户</button></div><div class="muted">账户和战绩仅保存在房主设备。</div></div><div id="liteLoginError" class="lite-error" role="status"></div></div>`;
$('nameInput').value=localStorage.getItem('gh_name')||'';
$('liteAccountToggle').onclick=()=>{const open=$('liteAccountFields').classList.toggle('hidden');$('liteAccountToggle').setAttribute('aria-expanded',String(!open));if(!open)$('litePin').focus()};
const liteTop=$('net').parentElement;const menuBtn=document.createElement('button');menuBtn.className='icon-btn';menuBtn.id='liteMenuBtn';menuBtn.textContent='···';menuBtn.setAttribute('aria-label','更多操作');liteTop.appendChild(menuBtn);
const menu=liteHTML('liteMenu',`<button id="liteRefreshMenu">刷新连接</button><button id="liteEndMenu">结束本局</button><button id="liteLeaveMenu">退出房间</button><button id="liteDissolve" class="hidden">解散房间</button>`);menu.className='lite-menu hidden';document.querySelector('.app').appendChild(menu);menuBtn.onclick=()=>menu.classList.toggle('hidden');
$('helpBtn').classList.add('hidden');$('settingsBtn').style.display='none';
const lobby=$('lobbyCard'),grid=lobby.querySelector('.mode-grid'),players=$('playersLobby'),ready=$('readyBtn'),start=$('startBtn');
const oldHead=lobby.firstElementChild, hint=$('lobbyHint');
const roomHead=liteHTML('liteRoomHead',`<div class="lite-room-head"><div><h1 id="liteRoomTitle">房间</h1></div><button class="lite-profile-entry" id="liteProfileEntry"><strong id="liteLobbyName">游客</strong><span id="liteLobbyPoints">我的战绩</span></button></div>`);
const library=liteHTML('liteLibrary',`<div class="lite-library-head"><h2>选择游戏 <span id="liteGameCount" class="lite-game-count">7</span></h2><div class="lite-search"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5" stroke-linecap="round"/></svg><input id="liteGameSearch" type="search" placeholder="搜索游戏" aria-label="搜索游戏" autocomplete="off" enterkeyhint="search"><button id="liteClearSearch" type="button" class="hidden" aria-label="清除搜索">×</button></div></div><div id="liteCarouselViewport"></div><div id="liteNoGames" class="lite-no-games hidden" role="status">没有找到相关游戏 <button id="liteResetSearch" type="button">清除搜索</button></div><div class="lite-carousel-footer"><span id="liteChoiceHint" class="muted"></span><div id="liteCarouselNav" class="lite-carousel-nav"><button id="liteGamesPrev" type="button" aria-label="上一组游戏">‹</button><input id="liteGamesScroll" type="range" min="0" max="1000" value="0" aria-label="横向浏览游戏"><button id="liteGamesNext" type="button" aria-label="下一组游戏">›</button></div></div>`);library.querySelector('#liteCarouselViewport').appendChild(grid);
const current=liteHTML('liteCurrent',`<div class="lite-current-top"><div><div class="lite-kicker" id="liteCurrentLabel">已选游戏</div><h2 id="liteGameName"></h2></div><button type="button" id="liteChangeGame" class="lite-change-game" aria-expanded="false" aria-controls="liteLibrary">更换游戏</button></div><div class="muted" id="liteRoomHint"></div><div class="lite-context-actions"><button class="lite-link" id="liteGameRules">规则</button><button class="lite-link" id="liteGameSettings">设置</button><button class="lite-link hidden" id="liteSiegeTrial">炮击试验场</button></div><div class="lite-config-summary" id="liteConfigSummary"></div>`);current.className='lite-current';
const seats=liteHTML('liteSeats',`<div class="lite-section-title"><h2>玩家 <span id="liteSeatCount"></span></h2><button class="lite-link" id="liteInvite">邀请朋友</button></div><div id="liteBotHint" class="muted"></div><div id="liteSeatList"></div><button class="lite-add-bot" id="liteAddBot">＋ 添加机器人</button>`);seats.className='lite-seats';seats.querySelector('#liteSeatList').appendChild(players);
const actions=liteHTML('liteActionDock',`<div class="lite-status" id="liteNext"></div><div class="lite-actions" id="liteLobbyActions"></div><button class="full green hidden" id="liteSolo">单人开局</button>`);actions.className='lite-action-dock';actions.querySelector('#liteLobbyActions').append(ready,start);ready.classList.add('full');start.classList.add('full');start.style.marginTop='0';
oldHead.remove();lobby.replaceChildren(roomHead,current,library,seats,actions);current.appendChild(hint);hint.classList.add('hidden');
const gameContext=liteHTML('liteGameContext',`<div><span id="liteGamePhase" class="lite-kicker"></span><strong id="liteTurnLabel"></strong></div><button class="lite-link" id="liteInGameRules">规则</button>`);gameContext.className='lite-game-context';$('gameCard').prepend(gameContext);
const resultActions=liteHTML('liteResultActions',`<div id="liteResultTable"></div><button class="full green hidden" id="liteReplay">再来一局</button>`);$('winnerCard').appendChild(resultActions);
const gameInfo={ship:{people:'2 人对战／单人机器人',desc:'回合制舰炮 · 海上争夺',rule:'双方轮流行动，每回合只能开炮或移动。选择移动后点击船只周围的圆圈，船只移到该位置并结束回合；选择开炮后沿用保卫子刊的角度、力度和炮弹机制，但取消重力。命中海上的增益可增强后续炮击，先摧毁对方子滩获胜。',fields:[]},siege:{people:"2 人对战／1～3 人合作",desc:"弹射 · 保卫子刊",rule:"保护子刊，摧毁对方子刊获胜。经典模式可选增益及稀有度；艺术就是爆炸预设分裂、连发、弹跳与爆炸。分裂每层翻倍、伤害平分，连发每层多一发，巨型提高伤害和爆炸范围。碰撞效果自动生效，制导过中线后自动强力追踪敌方子刊。所有增益统一选数量、开炮生效；支援技能在最终落点生成，护盾和加固保护下次敌方炮击，修复开炮时回血，瞬移到己方有效落点附近。TNT停稳1秒后爆炸，待爆TNT留场等待引爆，库存满的道具留在场上。",fields:['siegeMode','siegeCombatMode','siegeReload','siegeBuffMode','siegeWind','siegeAmmo','siegeItemCount']},army:{people:'2 人',desc:'双人暗棋 · 25 枚棋子',rule:'双方独立摆阵，军旗放大本营、地雷放后两排、炸弹不放前排。铁路直线长走，工兵可转弯；行营内不可被攻击，大本营内不可移出。司令阵亡公开军旗，工兵特殊行动公开身份。可选择攻占军旗或背回军旗。军衔从司令至工兵依次递减，同级同归于尽。工兵吃地雷，炸弹与其他棋同归于尽；攻旗模式炸弹可夺旗，背旗模式不可。背旗棋不能进入行营或山界；携旗者死亡时旗落地，敌方可再次拾起，须背回己方任一大本营。山界仅工兵可经无阻挡铁路进出，且不可被攻击。没有合法行动或认输判负。求和、悔棋需对方同意。',fields:['armyVictory','armyFirst','armyMountains','armyAnnotations']},cards:{people:'2–4 人',desc:'盖牌与质疑 · 可以虚张声势',rule:'每轮指定 A、Q 或 K 为目标牌。轮到你时暗出 1–3 张，下一家可继续盖牌或质疑。目标牌和 Joker 算真话；质疑后翻开上一手，失败者失去 1 点酒量。最后仍有酒量者获胜。',fields:['cardLives']},dice:{people:'2–4 人',desc:'观察自己的骰子，推测全场点数',rule:'叫骰表示全场至少有相应数量。下一家须增加数量，或同数量提高点数。开你：实际少于叫数才成功；抓准：实际刚好相等才成功。1 点万能开启时，叫 2–6 点可计入 1 点；叫 1 点只统计 1 点。',fields:['diceStart','onesWild','exactEnabled']},draw:{people:'2–4 人',desc:'轮流作画 · 支持机器人猜图练习',rule:'好友模式中，每人轮流选题并作画，其他人输入答案，越早猜中分数越高。不能写字、数字或拼音。加入绘画机器人后切换为猜图练习：机器人出题画简笔画，所有真人猜图，不支持机器人识别真人画作。',fields:['drawRounds','drawTime','drawLibrary','drawDifficulty']},ddz:{people:'3 个座位',desc:'1–3 真人 · 自动补足三家',rule:'三家各 17 张牌，3 张底牌归地主。轮流叫 1–3 分，地主先出。按合法牌型出牌或不出；地主先出完则地主获胜，否则农民获胜。空位自动补机器人。',fields:[]},chuanma:{people:'2–4 人',desc:'换三张 · 定缺 · 血战',rule:'使用万、筒、条共 108 张牌。先换三张同花色牌，再定缺；缺门尚未打完必须先打缺门。支持碰、杠、自摸、点炮，血战到底，采用简化番分。机器人可手动添加，纯真人 2–4 人也可开局。',fields:[]}};
function liteSummary(){const s=state.settings,m=state.mode;if(m==='ship')return '轮流行动 · 每回合移动或开炮 · 无重力海战';if(m==='siege'&&s.siegeTheme==='zombie')return '1～3人合作 · ' + (({easy:'简单',medium:'中等',hard:'困难',hell:'地狱'})[s.siegeZombieDifficulty]||'中等') + ' · '+(s.siegeZombieWaveMode==='endless'?`无尽尸潮 · 每${s.siegeZombieWaveInterval??3}轮增援`:'六波通关')+' · 增益'+({normal:'普通',advanced:'进阶',rare:'稀有'}[s.siegeZombieBuffIntensity]||'进阶')+' · 共享子刊';return m==='siege'?`${s.siegeTheme==='zombie'?'丧尸围城 · 1～3人合作':s.siegeTheme==='art'?'艺术就是爆炸':'经典模式'} · ${({classic:'经典',dynamic:'随机',random:'随机',pool_small:'小型随机',pool_medium:'中型随机',pool_large:'大型随机',standard:'标准对射',close:'近距突击',far:'远距高抛',peaks:'露顶堡垒',obstacle:'双层穿透堡',fragments:'悬重堡垒',overtop:'反射要塞',sky:'空中城堡',floating:'浮岛对决',floatingcenter:'浮空夹击',movingwall:'移动屏障'}[s.siegeMode]||'随机')}战场 · ${s.siegeCombatMode==='sync'||s.siegeCombatMode==='live'?'同步开炮':'回合制'} · ${s.siegeAmmo? s.siegeAmmo+' 发':'无限炮弹'} · 道具 ${s.siegeItemCount??13} 个`:m==='army'?`${s.armyVictory==='return'?'背回军旗':'攻占军旗'} · 山界${s.armyMountains?'开启':'关闭'}`:m==='cards'?`${s.cardLives} 点酒量`:m==='dice'?`每人 ${s.diceStart} 颗骰子 · 1 点${s.onesWild?'万能':'不万能'} · ${s.exactEnabled?'允许':'不允许'}抓准`:m==='draw'?(state.players.some(p=>p.isBot)?`机器人猜图练习 · ${s.drawRounds*3} 题 · 每题 ${s.drawTime} 秒`:`每人 ${s.drawRounds} 题 · 每题 ${s.drawTime} 秒`):m==='ddz'?'三家斗地主 · 空位自动补机器人':'血战到底 · 手动选择机器人 · 简化番分'}
function liteRules(){if(!state)return;const m=state.mode;const sheet=$('helpModal');sheet.querySelector('h2').textContent=liteGames[m]+' · 规则';sheet.querySelector('.rule').textContent=m==='siege'&&state.settings.siegeTheme==='zombie'?'1～3座炮台共同保护100点子刊。所有队友依次开炮后，僵尸行动。'+(state.settings.siegeZombieWaveMode==='endless'?'无尽尸潮：每完成设定轮数的全队炮击，增援一波；现有僵尸每轮仍会进攻。六阶后持续增援。':'六波通关：清空当前敌人才刷新下一波，清完六波获胜。')+'击杀僵尸获得的增益自动入库，无需补射拾取；地图固定增益点只有被炮弹拾取后才会补充，未拾取的增益不会随炮次或波次变更；普通强度间隔2炮、进阶与稀有强度间隔1炮刷新空位。增益强度仍决定补给数量、击杀奖励层数及稀有度出现率；合作不计竞技积分。':gameInfo[m].rule;sheet.classList.remove('hidden')}
function liteSettings(){if(!state||state.phase!=='lobby')return;const m=state.mode,box=$('settingsModal'),fields=m==='draw'&&state.players.some(p=>p.isBot)?['drawRounds','drawTime']:gameInfo[m].fields;box.querySelector('h2').textContent=liteGames[m]+' · 设置';themeLabel.classList.toggle('hidden',m!=='siege');box.querySelectorAll('.setting-grid > label').forEach(label=>{const field=label.querySelector('input,select');label.classList.toggle('hidden',field.id==='siegeTheme'?m!=='siege':!fields.includes(field.id));field.disabled=!state.isHost});if(m==='draw'){const label=$('drawRounds').parentElement.querySelector('.muted');label.textContent=state.players.some(p=>p.isBot)?'练习轮数（每轮 3 题）':'每人作画次数'}let fixed=$('liteFixedSettings');if(!fixed){fixed=document.createElement('div');fixed.id='liteFixedSettings';fixed.className='muted';box.querySelector('.setting-grid').after(fixed)}fixed.textContent=!fields.length?liteSummary()+'。当前采用固定规则，无需额外配置。':state.isHost?(m==='draw'&&state.players.some(p=>p.isBot)?'猜图练习使用内置简笔画，不使用普通词库。':'修改将应用于下一局，并记住你的设置。'):'由房主设置，以上为当前配置。';$('siegeAdvanced').classList.toggle('hidden',m!=='siege');if(m==='siege')initSiegeSettings();else for(const id of fields){const e=$(id);if(e&&state.settings[id]!==undefined){if(e.type==='checkbox')e.checked=!!state.settings[id];else e.value=state.settings[id]}}box.querySelector('.sheet').scrollTop=0;box.classList.remove('hidden')}
const siegeRoomAllowed=st=>{const raw=st.siegeAllowedBuffs;if(!Array.isArray(raw))return siegeV24Keys;const legacy=siegeV24Keys.filter(k=>!['springdrop','onewaydrop','skyportal'].includes(k));const previous=siegeV24Keys.filter(k=>k!=='onewaydrop');if(raw.length===previous.length&&previous.every(k=>raw.includes(k)))return siegeV24Keys;if(raw.length===legacy.length&&legacy.every(k=>raw.includes(k)))return siegeV24Keys;const old=siegeV24Keys.filter(k=>!['demolish','salvage','compound','springdrop','onewaydrop','skyportal'].includes(k));return old.every(k=>raw.includes(k))&&!['demolish','salvage','compound'].some(k=>raw.includes(k))?siegeV24Keys:raw};
const siegeBuffList=siegeV24Keys.map(k=>[k,siegeV24Names[k]]);
const siegeBuffGroups=['弹药','机制','效果','技能','负面'].map(group=>[group,siegeV24Keys.filter(k=>siegeV24Group(k)===group)]);
const siegeHard=siegeV24Cap;
const siegeIds=['siegeItemCount','siegeAmmo','siegeMode','siegeWind','siegeBuffMode','siegeCombatMode','siegeReload','siegeFortStrength'];
let siegePending=null,siegeSaving=false;
function siegeChoices(){return [...document.querySelectorAll('#siegeBuffChoices input[data-kind]')]}
const siegeLastFinite={siegeAmmo:20,siegeReload:15};
function siegeMapPreview(){
 const selected=$('siegeMode').value,pool={pool_small:['close','3 张随机'],pool_medium:['standard','4 张随机'],pool_large:['far','4 张随机']}[selected],mode=pool?pool[0]:selected;
 const name=siegeMapOptions.find(o=>o[0]===selected)?.[1]||'随机战场';
 const stone='#819c98',wood='#ab8057',core='#efd298',ground='#718976';
 const block=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1" fill="'+fill+'" stroke="#536e65" stroke-width=".7"/>';
 const fort=(x,mirror=false)=>{
  const pieces=[];const add=(dx,y,w,h,c)=>pieces.push(block(x+(mirror?-dx-w:dx),y,w,h,c));
  if(mode==='fragments'){
   add(-13,44,5,20,wood);add(8,44,5,20,wood);add(-16,38,32,6,stone);add(-10,31,20,7,stone);add(-5,24,10,7,stone);
  }else if(mode==='peaks'||mode==='overtop'){const base=mode==='peaks'?48:64;add(7,base-28,7,28,stone);add(-14,base-14,7,14,stone);}
  else if(mode==='obstacle'){add(8,43,5,21,stone);add(18,37,5,27,stone);add(-14,51,5,13,stone);}
  else if(['sky','floating','floatingcenter'].includes(mode)){add(-17,42,34,5,stone);add(-12,23,7,19,stone);add(5,23,7,19,wood);add(-12,19,24,4,stone);}
  else{add(-13,48,6,16,stone);add(7,48,6,16,wood);add(-13,44,26,4,stone);add(-6,32,12,12,stone);}
  const cy=mode==='peaks'?43:['sky','floating','floatingcenter'].includes(mode)?38:59;
  return pieces.join('')+'<circle cx="'+x+'" cy="'+cy+'" r="4" fill="'+core+'" stroke="#735c42"/>';
 };
 const middle=['overtop','floatingcenter'].includes(mode),left=middle?76:mode==='close'?42:mode==='far'?17:28,right=220-left;
 const extra=mode==='overtop'?'<rect x="63" y="19" width="94" height="4" fill="#6095ac"/>':mode==='movingwall'?block(105,27,10,29,stone):mode==='obstacle'?block(105,55,10,9,stone):'';
 const terrain=mode==='peaks'?'<path d="M0 64V48H68V64H152V48H220V78H0Z" fill="'+ground+'"/>':'<rect y="64" width="220" height="14" fill="'+ground+'"/>';
 const detail={fragments:'木柱承重 · 点燃坍塌',peaks:'顶部入口 · 主动俯冲',obstacle:'双层石墙 · 穿透爆破',overtop:'反弹板 · 反射攻击',sky:'浮空堡垒 · 空中效果',close:'近距对轰',far:'远距高抛'}[mode]||'堡垒对射';
 $('siegeMapPreview').innerHTML='<svg viewBox="0 0 220 78" width="100%" xmlns="http://www.w3.org/2000/svg"><rect width="220" height="78" rx="6" fill="#b6cdd0"/><path d="M0 52L50 35L96 51L157 31L220 52V78H0Z" fill="#99b3a4"/>'+terrain+fort(left)+fort(right,true)+extra+'<path d="M'+(middle?17:55)+' 61l7 -10M'+(middle?203:165)+' 61l-7 -10" stroke="#425b54" stroke-width="5" stroke-linecap="round"/><text x="110" y="11" font-size="9" fill="#34584e" text-anchor="middle">'+(pool?pool[1]:selected==='random'?'全部随机':detail)+'</text></svg>';
}
const siegeMapGroups={small:['pool_small','close','floating','fragments'],medium:['pool_medium','standard','peaks','obstacle','movingwall'],large:['pool_large','far','overtop','sky','floatingcenter'],all:['random','classic']};
const siegeMapOptions=[...$('siegeMode').options].map(o=>[o.value,o.textContent]);
const mapSizeRow=document.createElement('div');mapSizeRow.className='siege-choice-row';mapSizeRow.id='siegeMapSize';$('siegeMode').before(mapSizeRow);
for(const [k,name] of [['small','小型'],['medium','中型'],['large','大型'],['all','全部随机']]){const b=document.createElement('button');b.type='button';b.className='siege-choice';b.dataset.size=k;b.textContent=name;b.onclick=()=>{setSiegeMapSize(k,siegeMapGroups[k][0]);saveSiegeSettings()};mapSizeRow.append(b)}
function setSiegeMapSize(group,mode){const el=$('siegeMode');el.replaceChildren();for(const [key,name] of siegeMapOptions)if(siegeMapGroups[group].includes(key)){const o=document.createElement('option');o.value=key;o.textContent=name;el.append(o)}el.value=mode||siegeMapGroups[group][0];for(const b of mapSizeRow.children){b.classList.toggle('active',b.dataset.size===group);b.disabled=!state.isHost}}
const themeDock=document.createElement('div');themeDock.className='siege-theme-switch hidden';themeDock.setAttribute('role','group');themeDock.setAttribute('aria-label','玩法主题');themeDock.innerHTML='<button type="button" class="siege-choice" data-theme="classic">经典模式</button><button type="button" class="siege-choice" data-theme="art">艺术就是爆炸</button><button type="button" class="siege-choice" data-theme="zombie">丧尸围城</button>';current.querySelector('#liteConfigSummary').before(themeDock);
for(const btn of themeDock.children)btn.onclick=async()=>{if(!state?.isHost||state.phase!=='lobby')return;const st=state.settings;await action('siege_settings',{rulesVersion:24,itemCount:st.siegeItemCount??13,theme:btn.dataset.theme,rarities:st.siegeRarities||{},allowedBuffs:siegeV24Keys.filter(k=>siegeRoomAllowed(st).includes(k)),stackCaps:{},buffMode:'stock'});};
const themeLabel=document.createElement('label');themeLabel.innerHTML='<div class="muted">玩法主题</div><select id="siegeTheme"><option value="classic">经典模式</option><option value="art">艺术就是爆炸</option><option value="zombie">丧尸围城</option></select><div class="muted" id="siegeThemeHint"></div>';$('siegeMode').closest('label').before(themeLabel);
const zombieDifficultyLabel=document.createElement('label');zombieDifficultyLabel.className='hidden';zombieDifficultyLabel.innerHTML='<div class="muted">尸潮难度</div><select id="siegeZombieDifficulty"><option value="easy">简单</option><option value="medium">中等</option><option value="hard">困难</option><option value="hell">地狱</option></select>';themeLabel.after(zombieDifficultyLabel);
const zombieMapLabel=document.createElement('label');zombieMapLabel.className='hidden';zombieMapLabel.innerHTML='<div class="muted">战场地形</div><select id="siegeZombieMap"><option value="front">最后防线</option><option value="crossfire">腹背受敌</option><option value="ridge">高地与低谷</option><option value="basin">盆地要塞</option><option value="crest">双峰夹击</option><option value="random">随机地形</option></select>';zombieDifficultyLabel.after(zombieMapLabel);
const zombieWaveLabel=document.createElement('label');zombieWaveLabel.className='hidden';
zombieWaveLabel.innerHTML='<div class="muted">尸潮规则</div><select id="siegeZombieWaveMode"><option value="endless">无尽尸潮</option><option value="classic">六波通关 · 清波后刷新</option></select>';
const zombieIntervalLabel=document.createElement('label');zombieIntervalLabel.className='hidden';
zombieIntervalLabel.innerHTML='<div class="muted">每隔几轮增援</div><select id="siegeZombieWaveInterval">'+[1,2,3,4,5,6].map(n=>'<option value="'+n+'">'+n+' 轮</option>').join('')+'</select><small class="muted">全队每人各开一炮为一轮。开局第一波立即出现。</small>';
zombieMapLabel.after(zombieWaveLabel);zombieWaveLabel.after(zombieIntervalLabel);
const zombieBuffLabel=document.createElement('label');zombieBuffLabel.className='hidden';
zombieBuffLabel.innerHTML='<div class="muted">增益强度</div><select id="siegeZombieBuffIntensity"><option value="normal">普通</option><option value="advanced">进阶</option><option value="rare">稀有</option></select><small class="muted" id="siegeZombieBuffHint"></small>';
zombieWaveLabel.after(zombieBuffLabel);
const zombieBuffHints={
 normal:'常规补给：8个补给点 · 每次1层 · 每轮每人1次补给。',
 advanced:'强化补给：10个补给点 · 每次最多2层 · 每轮每人2次补给 · 高阶增益提前出现。',
 rare:'强力补给：12个补给点 · 每次最多3层 · 每轮每人3次补给 · 稀有增益更常见。'
};
$('siegeZombieBuffIntensity').onchange=saveSiegeSettings;
$('siegeZombieWaveMode').onchange=saveSiegeSettings;
$('siegeZombieWaveInterval').onchange=saveSiegeSettings;
$('siegeZombieMap').onchange=saveSiegeSettings;
$('siegeZombieDifficulty').onchange=saveSiegeSettings;
$('siegeTheme').onchange=saveSiegeSettings;
function siegeSettingsView(){siegeMapPreview();const zombie=$('siegeTheme').value==='zombie',art=$('siegeTheme').value==='art';$('siegeThemeHint').textContent=zombie?'1～3人轮流炮击 · 无尽模式可设置增援间隔 · 共同守护子刊':art?'大量分裂、连发和爆炸 · 随机炸药塔':'自定义增益 · 开局前选择稀有度';$('siegeTheme').disabled=!state.isHost;$('siegeFortHint').textContent={normal:'保持原版建筑耐久与炮击节奏',sturdy:'己方建筑受到的伤害减少25%，子刊不变',fortified:'己方建筑受到的伤害减少45%，子刊不变'}[$('siegeFortStrength').value];
 for(const id of ['siegeAmmo','siegeReload']){const el=$(id),zero=Number(el.value)===0&&el.value!=='';$(id+'Infinite').classList.toggle('active',zero);$(id+'Infinite').disabled=!state.isHost;el.placeholder='0 = 无限';if(!zero&&Number(el.value)>0)siegeLastFinite[id]=Number(el.value);}

 for(const id of ['siegeMode','siegeCombatMode','siegeWind','siegeAmmo'])$(id).closest('label').classList.toggle('hidden',zombie);
 zombieDifficultyLabel.classList.toggle('hidden',!zombie);zombieMapLabel.classList.toggle('hidden',!zombie);zombieWaveLabel.classList.toggle('hidden',!zombie);zombieIntervalLabel.classList.toggle('hidden',!zombie||$('siegeZombieWaveMode').value!=='endless');zombieBuffLabel.classList.toggle('hidden',!zombie);$('siegeZombieBuffHint').textContent=zombieBuffHints[$('siegeZombieBuffIntensity').value]||zombieBuffHints.advanced;$('siegeZombieDifficulty').disabled=!state.isHost;$('siegeZombieMap').disabled=!state.isHost;$('siegeZombieWaveMode').disabled=!state.isHost;$('siegeZombieWaveInterval').disabled=!state.isHost;$('siegeZombieBuffIntensity').disabled=!state.isHost;
 const choices=siegeChoices(),n=choices.filter(x=>x.checked&&(!zombie||!siegeV24Negatives.includes(x.dataset.kind))).length;$('siegeBuffCount').textContent=n+'/'+siegeBuffList.length;
 $('siegeReload').closest('label').classList.toggle('hidden',zombie||$('siegeCombatMode').value!=='sync');
 $('siegeBuffMode').closest('label').classList.add('hidden');
 $('siegeAllowedConfig').classList.toggle('hidden',art||(!zombie&&Number($('siegeItemCount').value)===0));
 for(const x of choices){const negative=zombie&&siegeV24Negatives.includes(x.dataset.kind);x.disabled=!state.isHost||art||negative;x.closest('.siege-buff-row').classList.toggle('hidden',negative);}
 for(const id of ['siegeCombatMode','siegeBuffMode','siegeWind','siegeFortStrength'])for(const b of $(id).parentElement.querySelectorAll('.siege-choice')){b.classList.toggle('active',b.dataset.value===$(id).value);b.disabled=!state.isHost;}
}
// Independent named presets; saved on this device, not tied to an individual room.
function siegePresetBar(kind,mount,readCurrent,apply){
 const storageKey='siege_presets_v1_'+kind,bar=document.createElement('div');
 bar.className='siege-preset-bar';bar.style.cssText='display:grid;gap:6px;margin:10px 0;padding:10px;border:1px solid #354640;border-radius:10px';
 const label=document.createElement('strong');label.textContent=kind==='buffs'?'增益组合预设':'稀有度组合预设';
 const select=document.createElement('select');select.setAttribute('aria-label',label.textContent);
 const name=document.createElement('input');name.type='text';name.placeholder='预设名称（如：爆破流）';name.maxLength=24;name.setAttribute('aria-label','预设名称');
 const buttons=document.createElement('div');buttons.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
 const message=document.createElement('small');message.className='muted';message.setAttribute('aria-live','polite');
 const get=()=>{try{const a=JSON.parse(localStorage.getItem(storageKey)||'[]');return Array.isArray(a)?a:[]}catch(_){return []}};
 const put=a=>localStorage.setItem(storageKey,JSON.stringify(a));
 function refresh(selected){select.replaceChildren(new Option('选择已保存预设',''));for(const p of get())if(p&&typeof p.name==='string')select.add(new Option(p.name,p.name));select.value=selected||'';load.disabled=remove.disabled=!select.value}
 function button(title,fn){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=title;b.onclick=fn;buttons.append(b);return b}
 const save=button('保存当前',()=>{if(!state?.isHost)return;const n=name.value.trim();if(!n){message.textContent='请输入预设名称';name.focus();return}const a=get(),at=a.findIndex(p=>p.name===n),value=readCurrent();if(at>=0){if(!confirm('覆盖预设「'+n+'」？'))return;a[at]={name:n,value}}else{if(a.length>=30){message.textContent='最多保存30组预设，请删除不再使用的预设';return}a.push({name:n,value})}try{put(a);refresh(n);message.textContent='已保存'}catch(_){message.textContent='保存失败，请检查设备存储空间'}});
 const load=button('加载',()=>{if(!state?.isHost)return;const p=get().find(p=>p.name===select.value);if(p){apply(p.value);message.textContent='已加载「'+p.name+'」';name.value=p.name}});
 const remove=button('删除',()=>{if(!state?.isHost)return;const n=select.value;if(!n||!confirm('删除预设「'+n+'」？'))return;try{put(get().filter(p=>p.name!==n));refresh();message.textContent='已删除'}catch(_){message.textContent='删除失败'}});
 select.onchange=()=>{name.value=select.value;load.disabled=remove.disabled=!select.value};bar.append(label,select,name,buttons,message);const summary=mount.querySelector(':scope > summary');if(summary)summary.after(bar);else mount.prepend(bar);refresh();return bar
}
const buffPresetBar=siegePresetBar('buffs',$('siegeAllowedConfig'),()=>siegeChoices().filter(x=>x.checked).map(x=>x.dataset.kind),value=>{if(!Array.isArray(value))return;const allowed=new Set(value);for(const x of siegeChoices())x.checked=allowed.has(x.dataset.kind);saveSiegeSettings()});
function initSiegeSettings(){const s=state.settings;$('siegeTheme').value=s.siegeTheme||'classic';const mode=s.siegeMode==='dynamic'?'random':s.siegeMode||'random';setSiegeMapSize(Object.keys(siegeMapGroups).find(k=>siegeMapGroups[k].includes(mode))||'all',mode);
 for(const [id,v] of Object.entries({siegeItemCount:s.siegeItemCount??13,siegeAmmo:s.siegeAmmo??0,siegeMode:s.siegeMode==='dynamic'?'random':s.siegeMode??'random',siegeWind:s.siegeWind??'medium',siegeBuffMode:s.siegeBuffMode??'auto',siegeCombatMode:s.siegeCombatMode==='live'?'sync':s.siegeCombatMode??'turn',siegeReload:s.siegeReload??15,siegeFortStrength:s.siegeFortStrength??'normal',siegeZombieDifficulty:s.siegeZombieDifficulty??'medium',siegeZombieMap:s.siegeZombieMap??'front',siegeZombieWaveMode:s.siegeZombieWaveMode??'endless',siegeZombieWaveInterval:s.siegeZombieWaveInterval??3,siegeZombieBuffIntensity:s.siegeZombieBuffIntensity??(s.siegeZombieWaveMode==='classic'?'normal':'advanced')})){$(id).value=v;$(id).disabled=!state.isHost;}
 const allowed=new Set(s.siegeAllowedBuffs??siegeBuffList.map(x=>x[0]));$('siegeBuffChoices').innerHTML=siegeBuffGroups.map(([group,keys])=>`<div class="siege-buff-group"><strong>${group}</strong><button type="button" data-buff-group="${group}" data-buff-on="1">全选</button><button type="button" data-buff-group="${group}" data-buff-on="0">取消</button></div>`+siegeBuffList.filter(([k])=>keys.includes(k)).map(([k,n])=>`<div class="siege-buff-row"><label><input type="checkbox" data-kind="${k}" ${allowed.has(k)?'checked':''}>${siegeIcon(k,18)}${n}</label><span class="muted">上限 ${siegeHard(k)}</span></div>`).join('')).join('');
 for(const btn of document.querySelectorAll('[data-buff-group]')){btn.disabled=!state.isHost;btn.onclick=()=>{const ks=siegeBuffGroups.find(g=>g[0]===btn.dataset.buffGroup)[1];for(const x of siegeChoices())if(ks.includes(x.dataset.kind))x.checked=btn.dataset.buffOn==='1';siegeSettingsView();saveSiegeSettings()}}
 for(const x of siegeChoices()){x.disabled=!state.isHost;x.onchange=saveSiegeSettings;}
 for(const id of ['siegeBuffAll','siegeBuffNone','siegeBuffInvert'])$(id).disabled=!state.isHost;
 buffPresetBar.classList.toggle('hidden',!state.isHost);
 siegeSettingsView();
}
function saveSiegeSettings(){if(!state.isHost)return;siegeSettingsView();let valid=true;
 for(const id of ['siegeItemCount','siegeAmmo','siegeReload']){const e=$(id);if(e.value===''||!e.checkValidity()){e.reportValidity();valid=false;}}
 const caps={};
 if(!valid)return;
 siegePending={rulesVersion:24,theme:$('siegeTheme').value,zombieDifficulty:$('siegeZombieDifficulty').value,zombieMap:$('siegeZombieMap').value,zombieWaveMode:$('siegeZombieWaveMode').value,zombieWaveInterval:Number($('siegeZombieWaveInterval').value),zombieBuffIntensity:$('siegeZombieBuffIntensity').value,rarities:state.settings.siegeRarities||{},itemCount:Number($('siegeItemCount').value),ammo:Number($('siegeAmmo').value),mode:$('siegeMode').value,wind:$('siegeWind').value,buffMode:'stock',combatMode:$('siegeCombatMode').value,reloadSeconds:Number($('siegeReload').value),allowedBuffs:siegeChoices().filter(x=>x.checked).map(x=>x.dataset.kind),stackCaps:caps,fortStrength:$('siegeFortStrength').value};flushSiegeSettings();
}
async function flushSiegeSettings(){if(siegeSaving)return;siegeSaving=true;try{while(siegePending){while(busy)await sleep(40);const next=siegePending;siegePending=null;const d=await action('siege_settings',next);if(!d?.ok&&!siegePending){initSiegeSettings();break;}}}finally{siegeSaving=false}}
for(const id of siegeIds)$(id).onchange=saveSiegeSettings;
for(const id of ['siegeAmmo','siegeReload'])$(id+'Infinite').onclick=()=>{$(id).value=Number($(id).value)===0?siegeLastFinite[id]:0;saveSiegeSettings()};
for(const id of ['siegeCombatMode','siegeBuffMode','siegeWind','siegeFortStrength']){const e=$(id),r=document.createElement('div');r.className='siege-choice-row';for(const o of e.options){const b=document.createElement('button');b.type='button';b.className='siege-choice';b.textContent=o.textContent.split(' · ')[0];b.dataset.value=o.value;b.onclick=()=>{e.value=o.value;saveSiegeSettings()};r.append(b);}e.after(r);}
for(const [id,fn] of [['siegeBuffAll',()=>true],['siegeBuffNone',()=>false],['siegeBuffInvert',x=>!x.checked]])$(id).onclick=()=>{for(const x of siegeChoices())x.checked=fn(x);saveSiegeSettings()};
$('liteGameRules').onclick=liteRules;$('liteInGameRules').onclick=liteRules;$('liteGameSettings').onclick=liteSettings;$('liteSiegeTrial').onclick=()=>location.href='/trial/siege?from='+encodeURIComponent(location.pathname);$('liteProfileEntry').onclick=()=>liteStats();$('liteAddBot').onclick=()=>action('add_bot');const rarityModal=liteHTML('siegeRarityMount',`<div class="modal lite-modal hidden" id="siegeRarityModal"><div class="sheet" style="max-height:88dvh;display:flex;flex-direction:column;overflow:hidden"><div class="sheet-head"><h2>开局 · 道具稀有度</h2><button class="icon-btn" id="siegeRarityClose">×</button></div><p class="muted">已设置默认等级，可直接开始。负面效果不参与稀有度设置。</p><div id="siegeRarityRows" style="display:grid;gap:6px;overflow:auto;min-height:0;flex:1;overscroll-behavior:contain;padding-right:3px"></div><div style="display:flex;gap:8px;margin-top:12px;flex-shrink:0;padding-top:8px;border-top:1px solid #354640"><button class="secondary" id="siegeRarityReset">默认等级</button><button class="green full" id="siegeRarityGo">开始游戏</button></div></div></div>`);document.body.append(rarityModal);
let rarityStart=null;
const rarityLevels=[['common','常见'],['uncommon','进阶'],['rare','稀有'],['precious','珍贵']];
const rarityPresetMount=document.createElement('div');rarityPresetMount.style.flexShrink='0';$('siegeRarityRows').before(rarityPresetMount);
siegePresetBar('rarities',rarityPresetMount,()=>Object.fromEntries(siegeV24Keys.filter(k=>!siegeV24Negatives.includes(k)).map(k=>[k,rarityStart?.levels[k]||siegeRarity(k)])),value=>{if(!rarityStart||!value||typeof value!=='object')return;rarityStart.levels=Object.fromEntries(Object.entries(value).filter(([k,v])=>siegeV24Keys.includes(k)&&!siegeV24Negatives.includes(k)&&rarityLevels.some(([l])=>l===v)));renderRarityRows()});
function openSiegeStart(kind){
 const st=state.settings,theme=st.siegeTheme||'classic',enabled=siegeV24Keys.filter(k=>siegeRoomAllowed(st).includes(k));
 rarityStart={kind,theme,enabled,levels:Object.fromEntries(Object.entries(st.siegeRarities||{}).filter(([k])=>!siegeV24Negatives.includes(k)))};if(theme==='art'||!enabled.some(k=>!siegeV24Negatives.includes(k))||(theme!=='zombie'&&st.siegeItemCount===0)){commitSiegeStart();return}
 renderRarityRows();$('siegeRarityModal').classList.remove('hidden');
}
function renderRarityRows(){const rows=$('siegeRarityRows');rows.replaceChildren();for(const k of rarityStart.enabled.filter(k=>!siegeV24Negatives.includes(k))){const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px;min-height:42px';row.innerHTML='<span style="flex:1;display:flex;align-items:center;gap:6px">'+siegeIcon(k,20)+siegeV24Names[k]+'</span><select aria-label="'+siegeV24Names[k]+'稀有度" style="width:106px">'+rarityLevels.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select>';const el=row.querySelector('select');el.value=rarityStart.levels[k]||siegeRarity(k);el.onchange=()=>rarityStart.levels[k]=el.value;rows.append(row)}}
async function commitSiegeStart(){if(!rarityStart)return;const q=rarityStart;rarityStart=null;$('siegeRarityModal').classList.add('hidden');while(siegeSaving)await sleep(40);const st=state.settings;const d=await action('siege_settings',{rulesVersion:24,theme:q.theme,zombieDifficulty:st.siegeZombieDifficulty??'medium',zombieMap:st.siegeZombieMap??'front',zombieWaveMode:st.siegeZombieWaveMode??'endless',zombieWaveInterval:st.siegeZombieWaveInterval??3,zombieBuffIntensity:st.siegeZombieBuffIntensity??'advanced',rarities:q.levels,allowedBuffs:q.enabled,stackCaps:{},buffMode:'stock',itemCount:st.siegeItemCount??13,ammo:st.siegeAmmo??0,mode:st.siegeMode||'random',wind:st.siegeWind||'medium',combatMode:st.siegeCombatMode||'turn',reloadSeconds:st.siegeReload??15,fortStrength:st.siegeFortStrength||'normal'});if(d?.ok)await action(q.kind)}
$('siegeRarityClose').onclick=()=>{$('siegeRarityModal').classList.add('hidden');rarityStart=null};
$('siegeRarityReset').onclick=()=>{if(rarityStart){rarityStart.levels={};renderRarityRows()}};
$('siegeRarityGo').onclick=commitSiegeStart;
start.addEventListener('click',e=>{if(state?.mode==='siege'){e.preventDefault();e.stopImmediatePropagation();openSiegeStart('start')}},true);
$('liteSolo').onclick=async()=>{if(state?.mode==='siege'){openSiegeStart('solo_start');return}while(siegeSaving)await sleep(40);await action('solo_start')};$('liteReplay').onclick=async()=>{const d=await action('reset');if(d?.ok){if(state.players.filter(p=>!p.isBot).length===1)await action('solo_start');else if(state.canStart)await action('start')}};
for(const id of ['Cards','Dice','Draw','Ddz','Chuanma']){const el=$('mode'+id);el.setAttribute('role','button');el.tabIndex=0;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}}
const dialogs=liteHTML('liteDialogs',`<div class="modal lite-modal hidden" id="liteInviteModal"><div class="sheet"><div class="sheet-head"><h2>邀请朋友</h2><button class="icon-btn" id="liteInviteClose">×</button></div><p class="muted">朋友连接同一个热点 / Wi-Fi，再扫描二维码。扫码进入本房间后可登录自己的本地账户。</p><select id="liteAddress"></select><input id="liteManualAddress" class="hidden" placeholder="例如 192.168.43.1" inputmode="url"><img id="liteQR" class="lite-qr" alt="房间邀请二维码"><div id="liteInviteUrl" class="lite-invite-url"></div><button class="full secondary" id="liteCopy" style="margin-top:12px">复制邀请链接</button></div></div><div class="modal lite-modal hidden" id="liteProfileModal"><div class="sheet"><div class="sheet-head"><h2>我的战绩</h2><button class="icon-btn" id="liteProfileClose">×</button></div><div id="liteProfileBody"></div></div></div>`);document.body.appendChild(dialogs);

/* Endless co-op checkpoints live behind one contextual lobby action. */
const siegeSavesEntry=document.createElement('button');siegeSavesEntry.type='button';
siegeSavesEntry.className='lite-link hidden';siegeSavesEntry.textContent='存档';
current.querySelector('.lite-context-actions').append(siegeSavesEntry);
const siegeSavesModal=liteHTML('siegeSavesMount',`<div class="modal lite-modal hidden" id="siegeSavesModal"><div class="sheet"><div class="sheet-head"><h2>无尽尸潮 · 存档</h2><button class="icon-btn" id="siegeSavesClose" aria-label="关闭">×</button></div><div id="siegeSavesList" style="display:grid;gap:8px;margin:12px 0"></div><div class="muted" style="font-size:12px">自动存档在每轮全队炮击结束后更新。手动存档可在对局内的房间菜单中保存。存档保存在本游戏服务器，不与房间码或 IP 绑定。</div><div id="siegeSavesGuest" style="display:grid;gap:8px;margin-top:12px"><button class="secondary" id="siegeSavesCopy">复制本机恢复码</button><div class="muted">如果服务器地址变化，在新地址下输入之前复制的恢复码。</div><input id="siegeSavesRecoverInput" autocomplete="off" spellcheck="false" maxlength="60" placeholder="粘贴旧恢复码"><button class="secondary" id="siegeSavesRecover">恢复游客存档</button></div><div id="siegeSavesStatus" role="status" style="margin-top:8px;font-size:12px"></div></div></div>`);
document.body.append(siegeSavesModal);
let siegeSavesKey='';
function renderSiegeSaveRows(data){
 const list=$('siegeSavesList');list.replaceChildren();
 siegeSavesKey=data.recoveryKey||'';
 $('siegeSavesGuest').classList.toggle('hidden',!siegeSavesKey&&!!liteProfile);
 const saves=data.saves||[];
 if(!saves.length){const p=document.createElement('p');p.className='muted';p.textContent='还没有存档。开始无尽尸潮并完成一轮炮击后，将自动记录进度。';list.append(p);return;}
 for(const save of saves){
  const row=document.createElement('div');row.style.cssText='padding:10px;border:1px solid #56645c;border-radius:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap';
  const label=document.createElement('div');label.style.flex='1 1 140px';
  const name=document.createElement('strong');name.textContent=(save.slot==='auto'?'自动存档':'手动存档')+' · 第'+save.round+'轮';
  const desc=document.createElement('div');desc.className='muted';desc.textContent='第'+save.wave+'阶 · '+save.players+'人 · 每'+save.interval+'轮增援 · '+new Date(save.updated*1000).toLocaleString();
  label.append(name,desc);
  const btn=document.createElement('button');btn.className='green';btn.textContent='读取';btn.disabled=!state?.isHost;
  btn.onclick=async()=>{if(!confirm('将当前房间切换到这个存档，确认读取？'))return;
    const d=await action('siege_save_load',{slot:save.slot});
    if(d?.loaded){$('siegeSavesModal').classList.add('hidden');toast('已读取存档');}
    else $('siegeSavesStatus').textContent=d?.error||'读取失败';};
  row.append(label,btn);list.append(row);
 }
}
async function openSiegeSaves(){
 if(!state?.isHost)return;
 $('siegeSavesStatus').textContent='';
 $('siegeSavesModal').classList.remove('hidden');
 const d=await action('siege_save_list');
 if(d?.saves)renderSiegeSaveRows(d);
 else $('siegeSavesStatus').textContent=d?.error||'无法读取存档列表';
}
siegeSavesEntry.onclick=openSiegeSaves;
$('siegeSavesClose').onclick=()=>$('siegeSavesModal').classList.add('hidden');
$('siegeSavesCopy').onclick=async()=>{
 const key=siegeSavesKey||localStorage.getItem('gh_guest_pref')||'';
 if(!key){$('siegeSavesStatus').textContent='当前没有游客恢复码';return;}
 try{await navigator.clipboard.writeText(key);$('siegeSavesStatus').textContent='恢复码已复制，请妥善保存。';}
 catch(_){$('siegeSavesRecoverInput').value=key;$('siegeSavesRecoverInput').select();$('siegeSavesStatus').textContent='已填入下方文本框，请长按复制。';}
};
$('siegeSavesRecover').onclick=async()=>{
 const key=$('siegeSavesRecoverInput').value.trim().toLowerCase();
 if(!/^[0-9a-f]{48}$/.test(key)){$('siegeSavesStatus').textContent='请输入完整的48位恢复码';return;}
 const d=await action('siege_save_recover',{recoveryKey:key});
 if(d?.saves){localStorage.setItem('gh_guest_pref',key);renderSiegeSaveRows(d);$('siegeSavesStatus').textContent='已恢复此游客的存档。';}
 else $('siegeSavesStatus').textContent=d?.error||'恢复失败';
};
const renderBeforeSiegeSaves=render;
render=function(){renderBeforeSiegeSaves();siegeSavesEntry.classList.toggle('hidden',!(state?.isHost&&state?.phase==='lobby'&&state?.mode==='siege'));};

function liteError(message=''){ $('liteLoginError').textContent=message }
function liteShowIdentity(){const signed=!!liteProfile; $('liteSigned').classList.toggle('hidden',!signed);$('liteLoginFields').classList.toggle('hidden',signed);if(signed){$('liteSignedName').textContent=liteProfile.name;$('liteSignedStats').textContent=`${liteProfile.points} 积分 · ${liteProfile.games} 局 · ${liteProfile.wins} 胜`}}
async function liteAccount(type){if(liteBusy)return;liteBusy=true;liteError();try{const d=await api('/api/account',{method:'POST',body:JSON.stringify({type,accountToken,name:$('nameInput').value.trim(),pin:$('litePin').value})});if(!d.ok)throw Error(d.error);accountToken=d.accountToken||accountToken;localStorage.setItem('gh_account_token',accountToken);liteProfile=d.profile;localStorage.setItem('gh_name',liteProfile.name);$('litePin').value='';liteShowIdentity();await join()}catch(e){liteError(e.message)}finally{liteBusy=false}}
// Override the existing join/reconnect functions; the server verifies the profile session.
join=async function(){if(joining)return;joining=true;$('joinBtn').disabled=true;try{const name=liteProfile?.name||$('nameInput').value.trim()||'玩家';localStorage.setItem('gh_name',name);const d=await api('/api/join',{method:'POST',body:JSON.stringify({name,token,playerId,seatKey,accountToken,claim:localStorage.getItem(seatStorage("gh_room_claim"))||""})});if(!d.ok)throw Error(d.error);token=d.token;playerId=d.playerId;localStorage.setItem(seatStorage("gh_token"),token);localStorage.setItem(seatStorage("gh_player_id"),playerId);shell();await refresh(true);if(litePendingGame&&state?.phase==='lobby'&&state.isHost&&state.mode!==litePendingGame)await action('set_mode',{mode:litePendingGame});litePendingGame=null;poll()}catch(e){liteError(e.message);toast(e.message)}finally{joining=false;$('joinBtn').disabled=false}};
reconnect=async function(){if(reconnecting)return false;reconnecting=true;try{const d=await api('/api/join',{method:'POST',body:JSON.stringify({name:accountToken?(localStorage.getItem('gh_name')||'玩家'):(localStorage.getItem('gh_guest_name')||'游客'),token,playerId,seatKey,accountToken,claim:localStorage.getItem(seatStorage("gh_room_claim"))||""})});if(!d.ok)return false;token=d.token;playerId=d.playerId;localStorage.setItem(seatStorage("gh_token"),token);localStorage.setItem(seatStorage("gh_player_id"),playerId);return true}catch(e){return false}finally{reconnecting=false}};
$('liteLogin').onclick=()=>liteAccount('login');$('liteRegister').onclick=()=>liteAccount('register');$('liteResume').onclick=join;$('joinBtn').onclick=()=>{accountToken='';liteProfile=null;localStorage.removeItem('gh_account_token');join()};$('litePin').onkeydown=e=>{if(e.key==='Enter')liteAccount('login')};
$('liteSwitch').onclick=async()=>{try{await api('/api/account',{method:'POST',body:JSON.stringify({type:'logout',accountToken})})}catch(e){} accountToken='';liteProfile=null;localStorage.removeItem('gh_account_token');clearLocalSeat();token='';playerId='';liteShowIdentity()};
async function liteLoadProfile(){if(!accountToken)return;try{const d=await api('/api/account',{method:'POST',body:JSON.stringify({type:'profile',accountToken})});if(!d.ok)throw Error(d.error);liteProfile=d.profile;liteShowIdentity()}catch(e){accountToken='';localStorage.removeItem('gh_account_token');liteShowIdentity()}}
async function liteInvite(){menu.classList.add('hidden');$('liteInviteModal').classList.remove('hidden');try{const d=await api('/api/invite');let urls=d.urls||[];if(/^http:\/\/\d+\.\d+\.\d+\.\d+/.test(location.origin)&&!location.hostname.startsWith('127.')&&!urls.includes(location.origin+'/'))urls.unshift(location.origin+'/');$('liteAddress').replaceChildren();urls.forEach(u=>{const op=document.createElement('option');op.value=u;op.textContent=u;$('liteAddress').appendChild(op)});const op=document.createElement('option');op.value='manual';op.textContent='手动填写房主 IP';$('liteAddress').appendChild(op);liteUpdateQR()}catch(e){toast('无法获取地址')}}
function liteUpdateQR(){const manual=$('liteAddress').value==='manual';$('liteManualAddress').classList.toggle('hidden',!manual);const ip=$('liteManualAddress').value.trim();let url=manual?(ip?`http://${ip}:${location.port||'8000'}/`:''):$('liteAddress').value;if(url&&roomPrefix)url=url.replace(/\/$/,'')+roomPrefix+'/';$('liteInviteUrl').textContent=url||'请填写房主局域网 IP';$('liteQR').classList.toggle('hidden',!url);$('liteCopy').disabled=!url;if(url)$('liteQR').src='/api/qr?url='+encodeURIComponent(url)}
$('liteAddress').onchange=liteUpdateQR;$('liteManualAddress').oninput=liteUpdateQR;$('liteInviteClose').onclick=()=>$('liteInviteModal').classList.add('hidden');$('liteCopy').onclick=async()=>{const url=$('liteInviteUrl').textContent;try{await navigator.clipboard.writeText(url);toast('链接已复制')}catch(e){prompt('复制邀请链接',url)}};
function liteStats(){menu.classList.add('hidden');$('liteProfileModal').classList.remove('hidden');const p=state?.profile||liteProfile;const body=$('liteProfileBody');if(!p){body.innerHTML='<p class="muted">当前是游客。本局结束后退出房间，注册本地账户即可累计战绩。</p>';return}body.innerHTML=`<div class="lite-kicker">${esc(p.name)} · 本机账户</div><div class="lite-metrics"><div><strong>${p.points}</strong><span>累计积分</span></div><div><strong>${p.games}</strong><span>好友 / 历史局</span></div><div><strong>${p.wins}</strong><span>获胜</span></div></div><p class="muted">好友局获胜 +3，失败 0；含机器人只记练习战绩。原始游戏分不计入账户积分。旧积分保留。</p><p class="muted">练习 ${p.practice?.games||0} 局 · ${p.practice?.wins||0} 胜</p><div class="title" style="font-size:15px;margin:16px 0 8px">好友 / 历史战绩</div>${p.stats.length?p.stats.map(s=>`<div class="lite-history-row"><span>${liteGames[s.game]||s.game}</span><small>${s.games} 局 · ${s.wins} 胜</small><b>${s.points} 分</b></div>`).join(''):'<p class="muted">完成第一局后显示战绩。</p>'}<div class="title" style="font-size:15px;margin:16px 0 8px">最近对局</div>${p.recent.map(r=>`<div class="lite-history-row"><span>${liteGames[r.game]||r.game} · ${r.won?'胜':'完成'}${r.queue==='practice'?' · 练习':''}<br><small>${new Date(r.ended*1000).toLocaleDateString()} · 游戏分 ${r.raw}</small></span><b>+${r.points}</b></div>`).join('')}`}
['liteRefreshMenu','liteEndMenu','liteLeaveMenu'].forEach(id=>$(id).classList.add('hidden'));$('liteProfileClose').onclick=()=>$('liteProfileModal').classList.add('hidden');$('liteInvite').onclick=liteInvite;$('liteRefreshMenu').onclick=()=>{menu.classList.add('hidden');manualRefresh()};$('liteEndMenu').onclick=()=>{menu.classList.add('hidden');endCurrentGame()};$('liteLeaveMenu').onclick=()=>{menu.classList.add('hidden');leaveRoom()};
const originalRender=render;
render=function(){
 if(state?.mode==='siege'&&state.phase==='siege_play'&&roomPrefix){location.replace(roomPrefix+'/siege');return}if(state?.mode==='ship'&&state.phase==='siege_play'&&roomPrefix){location.replace(roomPrefix+'/ship');return}tgSync();const scrolls=['ddzHand','cmRiver','playersGame'].map(id=>[id,$(id)?.scrollLeft||0]);originalRender();scrolls.forEach(([id,x])=>{if($(id))$(id).scrollLeft=x});if(!state)return;liteProfile=state.profile||liteProfile;const isLobby=state.phase==='lobby',finished=state.phase==='finished',m=state.mode,info=gameInfo[m],humans=state.players.filter(p=>!p.isBot),bots=state.players.filter(p=>p.isBot),count=state.players.length,max=m==='ship'?2:m==='army'?2:m==='siege'?(state.settings.siegeTheme==='zombie'?3:2):m==='ddz'?3:4,solo=humans.length===1,host=state.isHost,p=me();
 document.body.dataset.view=isLobby?'lobby':finished?'result':'game';document.body.dataset.game=m;document.body.dataset.phase=state.phase;document.body.dataset.myturn=String(state.turnPlayerId===playerId);$('liteEndMenu').classList.toggle('hidden',!host||isLobby);$('liteLeaveMenu').classList.remove('hidden');$('liteDissolve').classList.toggle('hidden',!host);$('liteRefreshMenu').classList.remove('hidden');
 if(isLobby){
  if(ddzDeal!==null)ddzResetPresentation();ddzWasLobby=true;
  $('liteRoomTitle').textContent='房间 '+(state.roomCode||'');$('liteLobbyName').textContent=p?.name||'游客';$('liteLobbyPoints').textContent=state.profile?`${state.profile.points} 积分`:'战绩';$('liteGameName').textContent=liteGames[m];$('liteRoomHint').textContent=info.people;liteCatalogueHint();$('liteCurrentLabel').textContent='已选游戏';if(lastRoomMode!==m&&!liteSearch.value){lastRoomMode=m;requestAnimationFrame(()=>{const active=grid.querySelector('.mode.active');if(active)grid.scrollLeft=Math.max(0,grid.scrollLeft+active.getBoundingClientRect().left-grid.getBoundingClientRect().left-(grid.clientWidth-active.clientWidth)/2)})}$('liteSiegeTrial').classList.toggle('hidden',m!=='siege');$('liteConfigSummary').textContent=liteSummary();themeDock.classList.toggle('hidden',m!=='siege');for(const b of themeDock.children){b.classList.toggle('active',b.dataset.theme===(state.settings.siegeTheme||'classic'));b.setAttribute('aria-pressed',String(b.dataset.theme===(state.settings.siegeTheme||'classic')));b.disabled=!host}$('liteSeatCount').textContent=`${count}/${state.modeSelected===false?4:max}`;$('liteBotHint').textContent='';
  $('liteAddBot').classList.toggle('hidden',!host||count>=max||(m==='draw'&&bots.length>0)||(m==='siege'&&state.settings.siegeTheme==='zombie'&&count>=2)||(m==='siege'&&state.settings.siegeTheme==='zombie'&&count>=2));
  players.querySelectorAll('.player').forEach((el,i)=>{const who=state.players[i],name=el.querySelector('.pname'),meta=el.querySelector('.pmeta');if(name){name.title=name.textContent;name.textContent=(who.id===playerId?'你 · ':'')+who.name}if(meta)meta.textContent=who.isBot?'机器人':`${who.id===state.hostPlayerId?'房主 · ':''}${who.connected?'在线':'离线'}`;if(who.isBot&&host){const b=document.createElement('button');b.type='button';b.className='seat-kick';b.textContent='移除';b.setAttribute('aria-label','移除 '+who.name);b.onclick=e=>{e.stopPropagation();action('remove_bot',{targetId:who.id})};el.appendChild(b)}});
  const chosen=state.modeSelected!==false;
  current.classList.toggle('hidden',!chosen);
  if(!chosen){liteLibraryOpen=true;liteCards().forEach(x=>x.classList.remove('active'))}
  library.classList.toggle('hidden',chosen&&!liteLibraryOpen);
  $('liteChangeGame').classList.toggle('hidden',!chosen||!host);
  $('liteChangeGame').setAttribute('aria-expanded',String(chosen&&liteLibraryOpen));
  $('liteAddBot').classList.toggle('hidden',!chosen||!host||count>=max||(m==='draw'&&bots.length>0)||(m==='siege'&&state.settings.siegeTheme==='zombie'&&count>=2));
  $('liteSolo').classList.toggle('hidden',!chosen||!host||!solo);$('liteSolo').disabled=count>max;ready.classList.add('hidden');start.classList.toggle('hidden',!chosen||!host||solo);start.disabled=!state.canStart;start.textContent='开始游戏';start.classList.toggle('green',state.canStart);$('liteSolo').textContent='单人开局';
  $('liteNext').textContent=!chosen?(host?'':'等待房主选游戏'):solo?(host?'':'等待房主开局'):count>max?'人数超过上限':humans.some(x=>!x.connected)?'有玩家离线':host?(state.canStart?'':'人数不足'):'等待房主开局';
  liteMemberNotice();
  for(const [id,maxN] of [['Cards',4],['Dice',4],['Draw',4],['Ddz',3],['Chuanma',4],['Army',2],['Siege',3]]){const el=$('mode'+id);el.dataset.ineligible=String(humans.length>maxN);el.setAttribute('aria-pressed',String(el.classList.contains('active')))}
 }
 if(!isLobby&&!finished){const turn=state.players.find(x=>x.id===state.turnPlayerId);let label=turn?.id===playerId?'轮到你':turn?`等待 ${turn.name}`:'等待其他玩家';if(m==='draw'){label=state.phase==='draw_reveal'?'本题结算':state.draw.drawerId===playerId?'你的作画回合':state.phase==='draw_play'?'猜出这幅画':label}if(m==='chuanma'){const cm=state.chuanma;if(state.phase==='cm_exchange')label=cm.exchangeSubmitted?'等待其他玩家换牌':'选择三张同花色牌';if(state.phase==='cm_dingque')label=cm.dingqueSubmitted?'等待其他玩家定缺':'选择缺门';if(state.phase==='cm_response')label=cm.responseOptions?.length&&!cm.responded?'选择响应':'等待其他玩家响应'}if(state.phase.endsWith('_reveal'))label='本轮结算';$('liteGamePhase').textContent=liteGames[m]+' · 第 '+(state.roundNo||1)+' 轮';$('liteTurnLabel').textContent=label;gameContext.classList.toggle('my-action',turn?.id===playerId||((m==='chuanma'||m==='draw')&&!label.startsWith('等待')&&!label.includes('结算')));}
 if(!isLobby&&m!=='ddz'){tgRender();if(finished&&tgBusy()){$('winnerCard').classList.add('hidden');$('gameCard').classList.remove('hidden');document.body.dataset.view='game';return}}
 if(finished&&m==='ddz'){renderDdz();if(ddzBusy()){$('winnerCard').classList.add('hidden');$('gameCard').classList.remove('hidden');document.body.dataset.view='game';return}}
 if(finished){let note=$('liteResultNote');if(!note){note=document.createElement('div');note.id='liteResultNote';note.className='lite-result-note';$('winnerName').parentElement.after(note)}note.textContent=state.profile?(state.myResult?.queue==='practice'?'练习局 · 不增加账户积分':`本局账户积分 +${state.myResult?.points??0} · 累计 ${state.profile.points} 分`):'游客对局不累计积分';const key={cards:'life',dice:'diceCount',draw:'score',ddz:'ddzScore',chuanma:'cmScore',army:'armyScore'}[m],unit={cards:'剩余酒量',dice:'剩余骰子',draw:'得分',ddz:'游戏分',chuanma:'游戏分',army:'对局结果'}[m];const outcome=state.myResult?.won;const headline=m==='army'?(state.army?.draw?'和棋':state.winnerId===playerId?'获胜':'本局结束'):state.profile?(outcome?'获胜':'本局结束'):(m==='ddz'?(p?.ddzScore>0?'获胜':'本局结束'):state.winnerName);$('winnerName').textContent=headline;$('winnerName').previousElementSibling.textContent='本局结算';const resultKey=JSON.stringify([state.roundResult,state.players.map(x=>[x.id,x[key]])]);if($('liteResultTable').dataset.key!==resultKey){$('liteResultTable').dataset.key=resultKey;$('liteResultTable').innerHTML=`<details class="lite-result-details"><summary>查看本局${unit}与结算详情</summary><p class="muted">${esc(state.roundResult||state.winnerName||'')}</p>${[...state.players].sort((a,b)=>b[key]-a[key]).map(x=>`<div class="lite-history-row"><span>${esc(x.name)}${x.id===playerId?' · 你':''}</span><b>${x[key]??0}</b></div>`).join('')}<p class="muted">游戏原始分不计入账户积分。</p></details>${m==='ddz'?`<details class="lite-result-details"><summary>回看本局行动</summary>${(state.ddz.events||[]).slice().reverse().map(e=>`<div class="lite-history-row"><span>${esc(e.playerName||'')} ${esc(ddzEventText(e))}</span><small>${(e.cards||[]).map(c=>esc(ddzCardLabel(c)+(SUIT_SYMBOL[c.suit]||''))).join(' ')}</small></div>`).join('')}</details>`:tgModes.includes(m)?`<details class="lite-result-details"><summary>回看本局行动</summary>${(state.tableEvents||[]).slice().reverse().map(e=>`<div class="lite-history-row"><span>${esc(tgText(e))}</span></div>`).join('')}</details>`:''}`;}$('liteReplay').classList.toggle('hidden',!host);}
};
// Existing page calls poll before this overlay, but fetch resolves after the script has mounted.
// Profile is resolved by the server when the room seat is acquired.

// One catalogue for the lobby and pre-join screen; independent games can be opened without a table seat.
const liteCatalogue={
 Cards:{mode:'cards',summary:'暗出与质疑',keywords:'骗子酒馆 骗子牌 liars bar cards poker 纸牌'},
 Dice:{mode:'dice',summary:'叫骰与开你',keywords:'大话骰 吹牛 骰子 骰盅 dice'},
 Draw:{mode:'draw',summary:'轮流作画',keywords:'你画我猜 画画 猜图 draw'},
 Ddz:{mode:'ddz',summary:'三人 · 自动补位',keywords:'斗地主 地主 扑克 ddz doudizhu'},
 Army:{mode:'army',summary:'双人暗棋',keywords:'军棋 陆战棋 军旗 暗棋 army junqi'},
 Chuanma:{mode:'chuanma',summary:'换三张 · 血战',keywords:'四川麻将 川麻 麻将 血战 mahjong'},
 Siege:{mode:'siege',summary:'弹射 · 堡垒破坏',keywords:'保卫子刊 拆家大战 炮击 炮弹 堡垒 弹射 愤怒的小鸟 siege artillery'}
};
const siegeCard=document.createElement('a');siegeCard.id='modeSiege';siegeCard.className='mode';siegeCard.href='#';siegeCard.innerHTML='<div class="mode-emoji" aria-hidden="true">拆</div><div><div class="mode-name">保卫子刊</div><div class="mode-desc">双人对战 · 三人合作</div></div>';grid.insertBefore(siegeCard,grid.firstElementChild);
let litePendingGame=null;
const liteSearch=$('liteGameSearch'),liteScroll=$('liteGamesScroll'),liteNav=$('liteCarouselNav');
const liteCards=()=>Array.from(grid.querySelectorAll('.mode'));
let liteLibraryOpen=false;
$('liteChangeGame').onclick=()=>{
 if(!state?.isHost||state.phase!=='lobby')return;
 liteLibraryOpen=!liteLibraryOpen;
 library.classList.toggle('hidden',!liteLibraryOpen);
 $('liteChangeGame').setAttribute('aria-expanded',String(liteLibraryOpen));
 if(liteLibraryOpen){liteSearch.value='';liteFilterGames();}
};
const liteNorm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
function liteCatalogueHint(){const count=liteCards().filter(el=>!el.classList.contains('hidden')).length;const text=liteSearch.value.trim()?`找到 ${count} 款游戏`:'';$('liteChoiceHint').textContent=text}
function liteUpdateCarousel(){
 const max=Math.max(0,grid.scrollWidth-grid.clientWidth),overflow=max>2;
 liteNav.classList.toggle('hidden',!overflow);liteScroll.value=overflow?Math.round(1000*grid.scrollLeft/max):0;
 liteScroll.style.setProperty('--thumb-size',Math.max(24,Math.round(liteScroll.clientWidth*grid.clientWidth/Math.max(1,grid.scrollWidth)))+'px');
 $('liteGamesPrev').disabled=grid.scrollLeft<2;$('liteGamesNext').disabled=grid.scrollLeft>=max-2;liteCatalogueHint();
}
function liteFilterGames(){const q=liteNorm(liteSearch.value.trim());let count=0;
 liteCards().forEach(el=>{const cfg=liteCatalogue[el.id.slice(4)];const matches=!q||liteNorm(el.textContent+' '+(cfg?.keywords||'')).includes(q);el.classList.toggle('hidden',!matches);if(matches)count++});
 $('liteGameCount').textContent=`${count}/${liteCards().length}`;$('liteGameCount').classList.toggle('hidden',!q);$('liteNoGames').classList.toggle('hidden',count!==0);$('liteCarouselViewport').classList.toggle('hidden',count===0);$('liteClearSearch').classList.toggle('hidden',!q);grid.scrollLeft=0;requestAnimationFrame(liteUpdateCarousel);
}
function liteClearQuery(){liteSearch.value='';liteFilterGames();liteSearch.focus()}
liteSearch.addEventListener('input',liteFilterGames);liteSearch.addEventListener('keydown',e=>{if(e.key==='Escape')liteClearQuery();if(e.key==='Enter'){const matches=liteCards().filter(el=>!el.classList.contains('hidden'));if(matches.length===1){e.preventDefault();matches[0].click()}}});
$('liteClearSearch').onclick=liteClearQuery;$('liteResetSearch').onclick=liteClearQuery;
function liteScrollPage(direction){grid.scrollBy({left:direction*Math.max(110,grid.clientWidth*.82),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
$('liteGamesPrev').onclick=()=>liteScrollPage(-1);$('liteGamesNext').onclick=()=>liteScrollPage(1);liteScroll.oninput=()=>{grid.scrollLeft=(grid.scrollWidth-grid.clientWidth)*Number(liteScroll.value)/1000};grid.addEventListener('scroll',liteUpdateCarousel,{passive:true});
if(window.ResizeObserver)new ResizeObserver(liteUpdateCarousel).observe(grid);window.addEventListener('resize',liteUpdateCarousel);
for(const [id,cfg] of Object.entries(liteCatalogue)){
 const el=$('mode'+id);el.querySelector('.mode-desc').textContent=cfg.summary;el.setAttribute('role','button');el.tabIndex=0;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}};
 el.onclick=e=>{e?.preventDefault();if(!j.classList.contains('hidden')){litePendingGame=cfg.mode;liteCards().forEach(x=>x.classList.toggle('active',x===el));$('liteChoiceHint').textContent='';if(liteProfile){$('liteResume').focus()}else{$('nameInput').focus()}return}if(state?.phase==='lobby'&&state.isHost){liteLibraryOpen=false;library.classList.add('hidden');$('liteChangeGame').setAttribute('aria-expanded','false');action('set_mode',{mode:cfg.mode})}};
}
// Keep native scrolling (touch/trackpad), plus a draggable slider for mouse and touch.
// Initial shell may have been mounted by a restored session before this script runs.
let lastRoomMode=null;const liteShellBase=shell;shell=function(){liteShellBase();if(library.parentElement!==lobby)lobby.insertBefore(library,current);library.classList.remove('hidden');requestAnimationFrame(liteUpdateCarousel)};
if(!j.classList.contains('hidden')){j.insertBefore(library,$('liteSigned'));$('liteChoiceHint').textContent=''}
requestAnimationFrame(liteUpdateCarousel);

$('liteDissolve').onclick=async()=>{if(!confirm('解散房间？所有玩家将返回公共大厅。'))return;const d=await action('dissolve');if(d?.ok){clearLocalSeat();location.href='/'}};
if(roomPrefix){const oldReconnect=reconnect;reconnect=async function(){try{const r=await fetch(roomPrefix+'/api/state?token='+encodeURIComponent(token),{cache:'no-store'});if(r.status===404){clearLocalSeat();location.replace('/');return false}}catch(e){}return oldReconnect()};const back=document.createElement('a');back.href='/';back.textContent='‹ 公共大厅';back.style.cssText='display:block;color:#c6dbb7;margin:8px 0';j.prepend(back)}

// Room identity comes from the public lobby; direct invitation links join automatically.
let liteMembers=null;
function liteMemberNotice(){const now=new Set(state.players.filter(p=>!p.isBot).map(p=>p.id));if(liteMembers){const joined=state.players.filter(p=>!p.isBot&&!liteMembers.has(p.id)&&p.id!==playerId);if(joined.length){const msg=joined.map(p=>p.name).join('、')+' 加入了房间';$('liteJoinNotice').textContent=msg;$('liteJoinNotice').classList.remove('hidden');toast(msg)}}liteMembers=now}
const joinNotice=document.createElement('div');joinNotice.id='liteJoinNotice';joinNotice.className='lite-join-notice hidden';joinNotice.setAttribute('role','status');seats.prepend(joinNotice);
if(roomPrefix){
 const waiting=document.createElement('div');waiting.className='lite-hero';waiting.innerHTML='<h1>正在进入房间</h1><p id="liteRoomEntryStatus">正在连接…</p><a href="/" style="color:var(--gold)">返回公共大厅</a>';
 for(const child of [...j.children])child.classList.add('hidden');j.prepend(waiting);
 // No identity form inside a room. Old account session is always sent, never downgraded.
 const oldName=localStorage.getItem('gh_name');const guest=localStorage.getItem('gh_guest_name')||('游客'+Math.floor(1000+Math.random()*9000));localStorage.setItem('gh_guest_name',guest);
 async function roomEntry(){try{
  const d=await api('/api/join',{method:'POST',body:JSON.stringify({name:accountToken?(oldName||'玩家'):guest,token,seatKey,accountToken,claim:localStorage.getItem(seatStorage('gh_room_claim'))||''})});
  if(!d.ok)throw Error(d.error);token=d.token;playerId=d.playerId;localStorage.setItem(seatStorage('gh_token'),token);localStorage.setItem(seatStorage('gh_player_id'),playerId);shell();await refresh(true);poll();
 }catch(e){$('liteRoomEntryStatus').textContent=e.message; if(!state){polling=false;j.classList.remove('hidden');}}}
 roomEntry();
}
