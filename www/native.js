// DailySaku native (Capacitor): kunci PIN opsional + pengingat 20.00
(function(){
var Cap=window.Capacitor, isNative=Cap&&Cap.isNativePlatform&&Cap.isNativePlatform();
function $(id){return document.getElementById(id)}
/* PIN v2: PBKDF2-SHA256 600.000 iterasi (rekomendasi OWASP) + salt acak
   per PIN. Format lama (ds_pin_hash SHA-256 tanpa salt, dan v2 dengan
   iterasi lebih rendah) tetap diterima sekali lalu dimigrasi ke 600.000
   saat PIN yang dimasukkan benar. */
var PIN_ITER=600000;
function b64(buf){var b=new Uint8Array(buf),s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s)}
function unb64(s){var bin=atob(s),b=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return b}
async function hashLama(s){var b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('dailysaku:'+s));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}
async function buatHashPin(pin){
  var salt=crypto.getRandomValues(new Uint8Array(16));
  var key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  var bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:salt,iterations:PIN_ITER},key,256);
  return {v:2,algo:'PBKDF2-SHA256',iter:PIN_ITER,salt:b64(salt),hash:b64(bits)};
}
async function cocokPin(pin,tersimpan){
  var key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  var bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unb64(tersimpan.salt),iterations:tersimpan.iter||PIN_ITER},key,256);
  var a=new Uint8Array(bits),b=unb64(tersimpan.hash),beda=a.length^b.length;
  for(var i=0;i<Math.min(a.length,b.length);i++)beda|=a[i]^b[i];
  return beda===0;
}
function pinTersimpan(){
  try{var v2=JSON.parse(localStorage.getItem('ds_pin_v2')||'null');
    if(v2&&v2.salt&&v2.hash)return v2;}catch(e){}
  return null;
}
function adaPin(){return !!(pinTersimpan()||localStorage.getItem('ds_pin_hash'))}
async function simpanPinBaru(pin){
  localStorage.setItem('ds_pin_v2',JSON.stringify(await buatHashPin(pin)));
  localStorage.removeItem('ds_pin_hash');
  localStorage.setItem('ds_pin_offered','1');
  localStorage.removeItem('ds_pin_gagal');
}
/* jeda bertingkat setelah PIN salah: 3x=5 dtk, lalu 15, 30, 60, 120, 300 */
function jedaBerikutnya(gagal){
  if(gagal<3)return 0;
  return Math.min(300,5*Math.pow(2,gagal-3)+(gagal>3?5*Math.pow(2,gagal-4):0));
}
function keadaanGagal(){
  try{return JSON.parse(localStorage.getItem('ds_pin_gagal')||'{"n":0,"sampai":0}')}catch(e){return{n:0,sampai:0}}
}
var pinVerifikasiBerjalan=false;
async function verifikasiPin(pin){
  /* klik paralel tidak boleh menghitung kegagalan dua kali */
  if(pinVerifikasiBerjalan)return {ok:false,sibuk:true,tunggu:0};
  pinVerifikasiBerjalan=true;
  try{
    var g=keadaanGagal();
    if(g.sampai>Date.now())return {ok:false,tunggu:Math.ceil((g.sampai-Date.now())/1000)};
    var v2=pinTersimpan(),ok=false;
    if(v2){
      ok=await cocokPin(pin,v2);
      if(ok&&(v2.iter||0)<PIN_ITER)await simpanPinBaru(pin);/* migrasi iterasi */
    }else{
      var lama=localStorage.getItem('ds_pin_hash');
      if(lama&&await hashLama(pin)===lama){ok=true;await simpanPinBaru(pin);/* migrasi */}
    }
    if(ok){localStorage.removeItem('ds_pin_gagal');return{ok:true}}
    g.n=(g.n||0)+1;
    var jeda=jedaBerikutnya(g.n);
    g.sampai=Date.now()+jeda*1000;
    localStorage.setItem('ds_pin_gagal',JSON.stringify(g));
    return {ok:false,tunggu:jeda,gagal:g.n};
  }finally{pinVerifikasiBerjalan=false}
}
window.DailySakuPin={buatHashPin:buatHashPin,cocokPin:cocokPin,
  jedaBerikutnya:jedaBerikutnya,verifikasiPin:verifikasiPin,adaPin:adaPin};
function overlay(html){var o=document.createElement('div');o.id='ds-pin';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.style.cssText='position:fixed;inset:0;z-index:99999;background:#44168e;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;font-family:inherit';o.innerHTML='<div style="max-width:340px;width:100%;text-align:center">'+html+'</div>';document.body.appendChild(o);return o}
var inputStyle='width:100%;box-sizing:border-box;padding:14px;border-radius:14px;border:0;font-size:22px;text-align:center;letter-spacing:8px;margin:8px 0 16px;min-height:52px';
var btnStyle='width:100%;padding:14px;border-radius:14px;border:0;background:#f5b841;color:#2a0f57;font-weight:700;font-size:16px;min-height:52px';
var ghostStyle='width:100%;padding:12px;border-radius:14px;border:1px solid #ffffff66;background:transparent;color:#fff;margin-top:10px;min-height:48px';
var labelStyle='display:block;text-align:left;font-size:14px;font-weight:700;margin-top:10px';
function pesan(o,teks){var el=o.querySelector('#ds-msg');if(el)el.textContent=teks}
function kunciTombol(o,sibuk){o.querySelectorAll('button,input').forEach(function(el){el.disabled=!!sibuk})}
function pinValid(p){return /^\d{4,6}$/.test(p)}
async function setPin(){
  var o=overlay('<h2>Buat PIN DailySaku</h2><p>4-6 angka. PIN diminta tiap aplikasi dibuka.</p>'+
    '<label style="'+labelStyle+'" for="ds-p1">PIN baru</label><input id="ds-p1" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" style="'+inputStyle+'">'+
    '<label style="'+labelStyle+'" for="ds-p2">Ulangi PIN baru</label><input id="ds-p2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" style="'+inputStyle+'">'+
    '<p id="ds-msg" role="alert" style="min-height:20px"></p>'+
    '<button id="ds-ok" style="'+btnStyle+'">Simpan PIN</button><button id="ds-no" style="'+ghostStyle+'">Nanti saja</button>');
  $('ds-no').onclick=function(){localStorage.setItem('ds_pin_offered','1');o.remove()};
  $('ds-ok').onclick=async function(){
    var p=$('ds-p1').value,p2=$('ds-p2').value;
    if(!pinValid(p)){pesan(o,'PIN harus 4-6 angka.');return}
    if(p!==p2){pesan(o,'PIN ulangan tidak sama. Coba lagi.');$('ds-p2').value='';return}
    kunciTombol(o,true);pesan(o,'Menyimpan PIN…');
    try{await simpanPinBaru(p)}catch(e){kunciTombol(o,false);pesan(o,'Gagal menyimpan PIN. Coba lagi.');return}
    o.remove();alert('PIN aktif');
  };
  $('ds-p1').focus();
}
async function kelolaPin(){
  /* ganti / matikan wajib PIN lama */
  var o=overlay('<h2>Kelola PIN</h2><p>Masukkan PIN lama dulu untuk mengganti atau mematikan PIN.</p>'+
    '<label style="'+labelStyle+'" for="ds-p1">PIN lama</label><input id="ds-p1" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6" style="'+inputStyle+'">'+
    '<p id="ds-msg" role="alert" style="min-height:20px"></p>'+
    '<button id="ds-ganti" style="'+btnStyle+'">Ganti PIN</button>'+
    '<button id="ds-mati" style="'+ghostStyle+'">Matikan PIN</button>'+
    '<button id="ds-no" style="'+ghostStyle+'">Batal</button>');
  $('ds-no').onclick=function(){o.remove()};
  async function cekLama(){
    kunciTombol(o,true);pesan(o,'Memeriksa PIN…');
    var hasil=await verifikasiPin($('ds-p1').value);
    kunciTombol(o,false);
    if(!hasil.ok){
      pesan(o,hasil.tunggu>0?'PIN salah. Tunggu '+hasil.tunggu+' detik sebelum mencoba lagi.':'PIN salah.');
      $('ds-p1').value='';return false;
    }
    return true;
  }
  $('ds-mati').onclick=async function(){
    if(!await cekLama())return;
    localStorage.removeItem('ds_pin_v2');localStorage.removeItem('ds_pin_hash');
    localStorage.removeItem('ds_pin_gagal');
    o.remove();alert('PIN dimatikan');location.reload();
  };
  $('ds-ganti').onclick=async function(){
    if(!await cekLama())return;
    o.remove();
    var o2=overlay('<h2>PIN baru</h2><p>4-6 angka.</p>'+
      '<label style="'+labelStyle+'" for="ds-p1">PIN baru</label><input id="ds-p1" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" style="'+inputStyle+'">'+
      '<label style="'+labelStyle+'" for="ds-p2">Ulangi PIN baru</label><input id="ds-p2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" style="'+inputStyle+'">'+
      '<p id="ds-msg" role="alert" style="min-height:20px"></p>'+
      '<button id="ds-ok" style="'+btnStyle+'">Simpan PIN baru</button><button id="ds-no" style="'+ghostStyle+'">Batal</button>');
    $('ds-no').onclick=function(){o2.remove()};
    $('ds-ok').onclick=async function(){
      var p=$('ds-p1').value,p2=$('ds-p2').value;
      if(!pinValid(p)){pesan(o2,'PIN harus 4-6 angka.');return}
      if(p!==p2){pesan(o2,'PIN ulangan tidak sama. Coba lagi.');$('ds-p2').value='';return}
      kunciTombol(o2,true);pesan(o2,'Menyimpan PIN…');
      try{await simpanPinBaru(p)}catch(e){kunciTombol(o2,false);pesan(o2,'Gagal menyimpan PIN. Coba lagi.');return}
      o2.remove();alert('PIN diganti');
    };
    $('ds-p1').focus();
  };
  $('ds-p1').focus();
}
async function unlock(){
  if(!adaPin())return true;
  return new Promise(function(res){
    var o=overlay('<h2>DailySaku terkunci</h2><p>Masukkan PIN kamu</p>'+
      '<label style="'+labelStyle+'" for="ds-p1">PIN</label><input id="ds-p1" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6" style="'+inputStyle+'">'+
      '<p id="ds-msg" role="alert" style="min-height:20px"></p>'+
      '<button id="ds-ok" style="'+btnStyle+'">Buka</button>');
    var timer=null;
    function kunciSementara(detik){
      var btn=$('ds-ok'),inp=$('ds-p1');
      btn.disabled=true;inp.disabled=true;
      var sisa=detik;
      pesan(o,'PIN salah. Tunggu '+sisa+' detik sebelum mencoba lagi.');
      clearInterval(timer);
      timer=setInterval(function(){
        sisa--;
        if(sisa<=0){clearInterval(timer);btn.disabled=false;inp.disabled=false;pesan(o,'');inp.focus()}
        else pesan(o,'PIN salah. Tunggu '+sisa+' detik sebelum mencoba lagi.');
      },1000);
    }
    var g=keadaanGagal();
    if(g.sampai>Date.now())kunciSementara(Math.ceil((g.sampai-Date.now())/1000));
    $('ds-ok').onclick=async function(){
      kunciTombol(o,true);pesan(o,'Memeriksa PIN…');
      var hasil=await verifikasiPin($('ds-p1').value);
      if(!hasil.ok&&!(hasil.tunggu>0))kunciTombol(o,false);
      if(hasil.ok){clearInterval(timer);o.remove();res(true)}
      else{
        $('ds-p1').value='';
        if(hasil.tunggu>0)kunciSementara(hasil.tunggu);
        else pesan(o,'PIN salah.');
      }
    };
    $('ds-p1').focus();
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
      list.push({id:2000+i,title:'DailySaku',body:'Sudah catat pengeluaran hari ini? Yuk catat biar perkiraan jatah amanmu lebih mendekati.',schedule:{at:d},smallIcon:'ic_stat_icon_config_sample'});
    }
    if(list.length)await LN.schedule({notifications:list});
  }catch(e){}
}
function settingsCard(){
  var p2=$('p2');if(!p2||$('ds-native-card'))return;
  var c=document.createElement('div');c.className='card';c.id='ds-native-card';c.style.marginTop='28px';
  c.innerHTML='<b>Aplikasi DailySaku</b><br><small>Kunci PIN opsional dan pengingat catat pukul 20.00 bila hari ini belum mencatat.</small><br><button class="btn ghost" id="ds-pin-btn" style="margin:12px 8px 0 0">'+(adaPin()?'Ganti / matikan PIN':'Aktifkan PIN')+'</button><button class="btn ghost" id="ds-notif-btn" style="margin:12px 0 0">Aktifkan pengingat 20.00</button>';
  p2.appendChild(c);
  $('ds-pin-btn').onclick=function(){if(adaPin())kelolaPin();else setPin()};
  $('ds-notif-btn').onclick=async function(){var b=$('ds-notif-btn');if(b.disabled)return;b.disabled=true;try{await scheduleReminder();alert('Pengingat pukul 20.00 dijadwalkan')}finally{b.disabled=false}};
}

/* ===== Login Google Drive di aplikasi =====
   Google menolak OAuth di dalam WebView (Error 400 invalid_request /
   disallowed_useragent), jadi tombol Drive di aplikasi TIDAK boleh
   memuat GIS sama sekali. Gantinya: penjelasan jujur + buka DailySaku
   Web di browser sistem, tempat login Drive memang jalan. Data
   aplikasi tidak otomatis pindah ke web: ekspor JSON di sini, impor
   di web, baru hubungkan Drive di sana. */
var diAplikasi=!!(isNative||window.DailySakuNative||location.protocol==='file:');
var WEB_URL='https://dailysaku.github.io/DailySaku/';
function bukaWeb(){
  if(window.DailySakuNative&&window.DailySakuNative.openExternal){
    try{window.DailySakuNative.openExternal(WEB_URL);return}catch(e){}
  }
  window.open(WEB_URL,'_blank','noopener');
}
function driveLewatWeb(){
  if($('ds-drive-web'))return;
  var loginTerbuka=$('login-overlay')&&$('login-overlay').classList.contains('on');
  var o=overlay('<h2>Backup Drive lewat web</h2>'+
    '<p style="text-align:left;line-height:1.55">Login Google tidak bisa dilakukan dari dalam aplikasi ini — Google menolak login dari WebView aplikasi. Backup Google Drive tetap bisa lewat DailySaku Web di browser HP ini.</p>'+
    '<p style="text-align:left;line-height:1.55"><b>Caranya:</b> 1) ketuk <b>Backup data (JSON)</b> di bawah, 2) buka DailySaku Web, 3) pulihkan dari file itu di web, 4) hubungkan Google Drive di web. Data di aplikasi ini tidak otomatis berpindah.</p>'+
    '<button id="ds-drive-open" style="'+btnStyle+'">Buka DailySaku Web</button>'+
    '<button id="ds-drive-backup" style="'+ghostStyle+'">Backup data (JSON) dulu</button>'+
    '<button id="ds-drive-close" style="'+ghostStyle+'">'+(loginTerbuka?'Lewati, lanjut tanpa Drive':'Tutup')+'</button>');
  o.id='ds-drive-web';o.style.zIndex='100000';
  $('ds-drive-open').onclick=function(){bukaWeb()};
  $('ds-drive-backup').onclick=function(){o.remove();if(window.backupData)window.backupData()};
  $('ds-drive-close').onclick=function(){o.remove();if(loginTerbuka&&window.loginLewati)window.loginLewati()};
}
window.DailySakuDriveWeb={diAplikasi:diAplikasi,bukaWeb:bukaWeb,driveLewatWeb:driveLewatWeb};
/* Login Google native (Capacitor SocialLogin): akun dipilih di UI sistem
   Android, access token dipakai langsung ke Drive API (scope appdata).
   Butuh OAuth client Android (package id.dailysaku.app + SHA-1 keystore
   rilis) di proyek Google Cloud yang sama; webClientId di bawah adalah
   OAuth client Web yang sudah dipakai versi web. */
var WEB_CLIENT_ID='18425965449-2nv6gjpjpa58juoldb33qerp5ph5aoq7.apps.googleusercontent.com';
var socialLogin=(isNative&&Cap.Plugins&&Cap.Plugins.SocialLogin)||null;
var socialSiap=false;
async function loginGoogleNative(){
  if(!socialSiap){await socialLogin.initialize({google:{webClientId:WEB_CLIENT_ID,mode:'online'}});socialSiap=true}
  var res=await socialLogin.login({provider:'google',options:{scopes:['https://www.googleapis.com/auth/drive.appdata']}});
  var r=(res&&res.result)||res||{};
  var tok=r.accessToken&&(r.accessToken.token||r.accessToken);
  if(!tok)throw new Error('token kosong');
  return tok;
}
if(diAplikasi&&socialLogin){
  window.hubungkanDrive=async function(setelah,maksud){
    try{
      window.driveToken=await loginGoogleNative();
      localStorage.setItem('sm_drive','1');
      if(window.statusAwalDrive)window.statusAwalDrive();
      if(window.setelahLoginDrive)window.setelahLoginDrive(setelah,maksud);
      else if(setelah)setelah(true);
    }catch(e){
      if(window.tombolDriveSibuk)window.tombolDriveSibuk(false);
      alert('Login Google dibatalkan atau gagal. Coba lagi ya.');
      if(setelah)setelah(false);
    }
  };
  window.loginDriveLanjut=function(){window.hubungkanDrive(function(ok){if(ok===false)return;if(window.tutupLogin)window.tutupLogin(function(){if(window.mulaiOnboarding)window.mulaiOnboarding()})})};
  var pulihAsli=window.pulihkanDariDrive;
  window.pulihkanDariDrive=function(setelah,langsung){
    if(window.driveToken&&pulihAsli)return pulihAsli(setelah,langsung);
    window.hubungkanDrive(function(ok){if(ok&&pulihAsli)pulihAsli(setelah,true);else if(setelah)setelah(false)},'pulihkan');
  };
  window.putuskanDrive=async function(){
    try{await socialLogin.logout({provider:'google'})}catch(e){}
    window.driveToken=null;window.driveFileId=null;
    localStorage.removeItem('sm_drive');
    if(window.statusAwalDrive)window.statusAwalDrive();
  };
}else if(diAplikasi){
  /* APK manual lama tanpa plugin: jalur web seperti sebelumnya. */
  window.hubungkanDrive=function(setelah,maksud){driveLewatWeb();if(maksud==='pulihkan'&&setelah)setelah(false)};
  window.loginDriveLanjut=function(){driveLewatWeb()};
  window.pulihkanDariDrive=function(setelah){driveLewatWeb();if(setelah)setelah(false)};
  window.putuskanDrive=function(){driveLewatWeb()};
  var statusAsli=window.statusAwalDrive;
  if(statusAsli)window.statusAwalDrive=function(){
    statusAsli();
    var btn=$('drive-btn');if(btn&&!btn.disabled&&btn.textContent!=='Backup Drive lewat Web')btn.textContent='Backup Drive lewat Web';
    var bp=$('drive-pulih-btn');if(bp&&bp.textContent!=='Pulihkan lewat Web')bp.textContent='Pulihkan lewat Web';
    var el=$('drive-st');
    if(el&&el.dataset.dsWeb!=='1'){el.dataset.dsWeb='1';el.textContent='Login Google tidak bisa dari dalam aplikasi (ditolak Google untuk WebView). Backup Drive dilakukan lewat DailySaku Web di browser: ekspor JSON dari aplikasi ini, impor di web, lalu hubungkan Drive di sana.';}
  };
}

document.addEventListener('DOMContentLoaded',async function(){
  settingsCard();
  if(diAplikasi&&!socialLogin){
    var ubahLabel=function(){var b=$('login-drive-btn');if(b){var sp=b.querySelector('span');if(sp&&sp.textContent!=='Backup Drive lewat Web')sp.textContent='Backup Drive lewat Web'}};
    ubahLabel();new MutationObserver(ubahLabel).observe(document.body,{childList:true,subtree:true});
    if(window.statusAwalDrive)window.statusAwalDrive();
  }
  await unlock();
  if((isNative||window.DailySakuNative)&&!adaPin()&&!localStorage.getItem('ds_pin_offered'))setTimeout(setPin,800);
  scheduleReminder();
  if(isNative&&Cap.Plugins.SplashScreen)Cap.Plugins.SplashScreen.hide().catch(function(){});
});
})();
