"""Guest/account endless checkpoints survive a room change and never rely on IP."""
import importlib.util,os,tempfile,json,time
from pathlib import Path
os.environ['GAMEHALL_DATA_DIR']=tempfile.mkdtemp(prefix='siege_checkpoint_')
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('game',root/'dist/game_hall_lan_v6_2.py')
g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)

secret='a'*48
host=dict(id='old-host',name='Old host',accountId=None,isBot=False)
record=g._room_record('AA1001');record.update(prefHost=host['id'],guestPref=secret,selected=True)
g.ROOMS[record['code']]=record
with g._room_scope(record):
    g.STATE.update(mode='siege',players=[host],hostPlayerId=host['id'],
                   phase='siege_play')
    r=g._siege_new('Old host',host['id'],False,8,'classic','off',0)
    r.update(zombieSolo=True,zombiePlayerCount=1,zombieMap='front',
             zombieWaveMode='endless',zombieWaveInterval=1,zombieBuffIntensity='rare',
             shots=[9])
    g._siege_v24_setup(r,'zombie')
    g._siege_field(r)
    r.update(code=record['code'],players=[dict(name=host['name'],key=host['id'])],
             phase='play',turn=0,event={'frames':[[3,'large replay']]},until=0.)
    r['zombie'].update(round=10,wave=6,kills=31,spawned=43)
    r['buffs'][0]['springdrop']=3
    g.STATE['siege']=r
    g.STATE['settings'].update(siegeTheme='zombie',siegeZombieWaveMode='endless',
                                siegeZombieWaveInterval=1,siegeZombieBuffIntensity='rare')
    result,status=g._room_siege_save_action(host,'siege_save',{})
    assert status==200 and result['slot']=='manual',result
    assert [x['slot'] for x in result['saves']]==['manual']
    disk=json.loads(g.SIEGE_SAVES_FILE.read_text(encoding='utf-8'))
    saved=disk['guest:'+secret]['manual']
    assert saved['round']==10 and saved['wave']==6 and saved['interval']==1
    assert 'event' not in saved['snapshot'] and 'players' not in saved['snapshot']
    assert saved['snapshot']['buffs'][0]['springdrop']==3
    assert saved['snapshot']['shots']==[9]
    assert g._room_siege_save_action(dict(id='other'), 'siege_save_list',{})[1]==403
    r['until']=time.time()+50
    assert g._room_siege_save_action(host,'siege_save',{})[1]==409
    assert g._room_siege_checkpoint(host,'auto',allow_busy=True)[1]==200

# A different LAN address/browser origin supplies a different local guest ID.
# The old 192-bit recovery key claims its original saves, not an IP.
newhost=dict(id='new-host',name='Returning player',accountId=None,isBot=False)
other=g._room_record('AA1002');other.update(prefHost=newhost['id'],guestPref='b'*48)
g.ROOMS[other['code']]=other
with g._room_scope(other):
    g.STATE.update(mode='siege',players=[newhost],hostPlayerId=newhost['id'],phase='lobby')
    result,status=g._room_siege_save_action(newhost,'siege_save_list',{})
    assert status==200 and result['saves']==[]
    assert g._room_siege_save_action(newhost,'siege_save_recover',{'recoveryKey':'c'*48})[1]==404
    result,status=g._room_siege_save_action(newhost,'siege_save_recover',{'recoveryKey':secret})
    assert status==200 and len(result['saves'])==2 and result['recoveryKey']==secret
    result,status=g._room_siege_save_action(newhost,'siege_save_load',{'slot':'manual'})
    assert status==200 and result['loaded'],(status,result)
    loaded=g.STATE['siege']
    assert loaded['players']==[dict(name=newhost['name'],key=newhost['id'])]
    assert loaded['code']==other['code']
    assert loaded['zombie']['round']==10 and loaded['zombie']['wave']==6
    assert loaded['buffs'][0]['springdrop']==3 and loaded['shots']==[9]
    assert loaded['zombieWaveInterval']==1 and g.STATE['settings']['siegeZombieWaveInterval']==1
    assert loaded['event'] is None and loaded['until']==0.
    assert g.STATE['phase']=='siege_play' and g.STATE['turnPlayerId']==newhost['id']
    result,status=g._room_siege_save_action(newhost,'siege_save_delete',{'slot':'manual'})
    assert status==200 and [x['slot'] for x in result['saves']]==['auto']

# Joined seats must match the saved 1/2/3-player format before resumption.
with g._room_scope(other):
    g.STATE['players'].append(dict(id='extra',name='Extra',isBot=False))
    assert g._room_siege_save_action(newhost,'siege_save_load',{'slot':'auto'})[1]==409

print('Endless saves: manual + auto, owner-only access, 192-bit guest recovery, new room/seat mapping, round+buff preservation, player count guard PASS')
