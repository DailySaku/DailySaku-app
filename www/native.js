// DailySaku native (Capacitor): kunci PIN opsional + pengingat 20.00
(function(){
var Cap=window.Capacitor, isNative=Cap&&Cap.isNativePlatform&&Cap.isNativePlatform();
function $(id){return document.getElementById(id)}
async function hash(s){var b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('dailysaku:'+s));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}
function overlay(html){var o=document.createElement('div');o.id='ds-pin';o.style.cssText='position:fixed;inset:0;z-index:99999;background:#4c1d95;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;font-family:inherit';o.innerHTML='<div style="max-width:340px;width:100%;text-align:center">'+html+'</div>';document.body.appendChild(o);return o}
var inputStyle='width:100%;box-sizing:border-box;padding:14px;border-radius:14px;border:0;font-size:22px;text-align:center;letter-spacing:8px;margin:16px 0';
var btnStyle='width:100%;padding:14px;border-radius:14px;border:0;background:#f59e0b;color:#1f2937;font-weight:700;font-size:16px';
var ghostStyle='width:100%;padding:12px;border-radius:14px;border:1px solid #ffffff66;background:transparent;color:#fff;margin-top:10px';
async function setPin(){
  var o=overlay('<h2>Buat PIN DailySaku</h2><p>4-6 angka. PIN diminta tiap aplikasi dibuka.</p><input id="ds-p1" type="password" inputmode="numeric" maxlength="6" style="'+inputStyle+'"><button id="ds-ok" style="'+btnStyle+'">Simpan PIN</button><button id="ds-no" style="'+ghostStyle+'">Nanti saja</button>');
  $('ds-no').onclick=function(){localStorage.setItem('ds_pin_offered','1');o.remove()};
  $('ds-ok').onclick=async function(){var p=$('ds-p1').value;if(!/^\d{4,6}$/.test(p)){alert('PIN harus 4-6 angka');return}localStorage.setItem('ds_pin_hash',await hash(p));localStorage.setItem('ds_pin_offered','1');o.remove();alert('PIN aktif')};
}
async function unlock(){
  var saved=localStorage.getItem('ds_pin_hash');if(!saved)return true;
  return new Promise(function(res){
    var o=overlay('<h2>DailySaku terkunci</h2><p>Masukkan PIN kamu</p><input id="ds-p1" type="password" inputmode="numeric" maxlength="6" style="'+inputStyle+'"><button id="ds-ok" style="'+btnStyle+'">Buka</button>');
    $('ds-ok').onclick=async function(){if(await hash($('ds-p1').value)===saved){o.remove();res(true)}else{$('ds-p1').value='';alert('PIN salah')}};
  });
}
function recordedOn(dateStr){
  try{var db=JSON.parse(localStorage.getItem('sm_v6')||'{}');return (db.t||[]).some(function(x){return x.d===dateStr})}catch(e){return false}
}
async function scheduleReminder(){
  if(window.DailySakuNative){try{window.DailySakuNative.scheduleReminder()}catch(e){}return}
  if(!isNative||!Cap.Plugins.LocalNotifications)return;
  var LN=Cap.Plugins.LocalNotifications;
  try{
    var perm=await LN.requestPermissions();if(perm.display!=='granted')return;
    var pending=await LN.getPending();
    if(pending.notifications.length)await LN.cancel({notifications:pending.notifications});
    var list=[],now=new Date();
    for(var i=0;i<14;i++){
      var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,20,0,0);
      if(d<=now)continue;
      var ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      if(i===0&&recordedOn(ds))continue;
      list.push({id:2000+i,title:'DailySaku',body:'Sudah catat pengeluaran hari ini? Yuk catat biar jatah amanmu tetap akurat.',schedule:{at:d},smallIcon:'ic_stat_icon_config_sample'});
    }
    if(list.length)await LN.schedule({notifications:list});
  }catch(e){}
}
function settingsCard(){
  var p2=$('p2');if(!p2||$('ds-native-card'))return;
  var c=document.createElement('div');c.className='card';c.id='ds-native-card';c.style.marginTop='28px';
  c.innerHTML='<b>Aplikasi DailySaku</b><br><small>Kunci PIN opsional dan pengingat catat pukul 20.00 bila hari ini belum mencatat.</small><br><button class="btn ghost" id="ds-pin-btn" style="margin:12px 8px 0 0">'+(localStorage.getItem('ds_pin_hash')?'Ganti / matikan PIN':'Aktifkan PIN')+'</button><button class="btn ghost" id="ds-notif-btn" style="margin:12px 0 0">Aktifkan pengingat 20.00</button>';
  p2.appendChild(c);
  $('ds-pin-btn').onclick=async function(){
    if(localStorage.getItem('ds_pin_hash')&&confirm('Matikan PIN? Batal untuk ganti PIN baru.')){localStorage.removeItem('ds_pin_hash');alert('PIN dimatikan');location.reload();return}
    setPin();
  };
  $('ds-notif-btn').onclick=async function(){await scheduleReminder();alert('Pengingat pukul 20.00 dijadwalkan')};
}
document.addEventListener('DOMContentLoaded',async function(){
  settingsCard();
  await unlock();
  if((isNative||window.DailySakuNative)&&!localStorage.getItem('ds_pin_hash')&&!localStorage.getItem('ds_pin_offered'))setTimeout(setPin,800);
  scheduleReminder();
  if(isNative&&Cap.Plugins.SplashScreen)Cap.Plugins.SplashScreen.hide().catch(function(){});
});
})();
