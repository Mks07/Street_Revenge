// Müzik ölçümü: her parçayı çevrim dışı işler, tepe ve ortalama ses düzeyini konsola yazar (dosya üretmez).
// Başsız tarayıcının sanal zamanında çevrim dışı işleme ilerlemediği için sonuç konsoldan okunur: CLAUDE.md "Test".
(function(){var s=[],ads=Object.keys(Muzik.PARCALAR),i=0;
function bitir(){console.log("MZ BITTI "+__errs.join("|"));s.push("errs "+__errs.join(" | "));s.push("BITTI");var p=document.getElementById("SONUC");p.textContent=s.join("\n");p.hidden=false;}
function sonraki(){ if(i>=ads.length){bitir();return;} var ad=ads[i++], b=Muzik.bilgi(ad), sure=Math.min(12,b.sure+1);
 var pr=Muzik.isle(ad,sure); if(!pr){s.push("isle yok");bitir();return;}
 pr.then(function(buf){var d=buf.getChannelData(0),pk=0,sq=0,nan=0,sn=[],w=22050;
  for(var k=0;k<d.length;k++){var v=d[k]; if(v!==v){nan++;continue;} var a=Math.abs(v); if(a>pk)pk=a; sq+=v*v;}
  for(var j=0;j+w<=d.length;j+=w){var q=0;for(var m=j;m<j+w;m++)q+=d[m]*d[m];sn.push(Math.sqrt(q/w).toFixed(2));}
  console.log("MZ "+ad+" sure "+b.sure.toFixed(1)+"s peak "+pk.toFixed(2)+" rms "+Math.sqrt(sq/d.length).toFixed(3)+" nan "+nan+" sn: "+sn.join(" "));
  s.push(ad+" sure "+b.sure.toFixed(1)+"s peak "+pk.toFixed(2)+" rms "+Math.sqrt(sq/d.length).toFixed(3)+" nan "+nan+" saniye: "+sn.join(" "));
  sonraki();}).catch(function(e){s.push(ad+" HATA "+e);sonraki();});}
var p0=document.getElementById("SONUC");p0.textContent="basladi "+typeof OfflineAudioContext;p0.hidden=false;sonraki();})();
