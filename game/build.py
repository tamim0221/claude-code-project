# يبني docs/index.html (النسخة المستقلة لـ GitHub Pages) من index.html + net.js + مكتبة MQTT.js
# npm i mqtt@5.10.1 && python3 game/build.py node_modules/mqtt/dist/mqtt.min.js
import sys,os
h=os.path.dirname(os.path.abspath(__file__));t=open(h+'/index.html').read();lib=open(sys.argv[1]).read()
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:60]); t=t.replace(a,b)
r("الاتصال المباشر مو متاح في هذي النسخة المفتوحة. لازم كل واحد يكون مسجّل دخوله في Claude، وصاحب اللعبة يدعو الثاني بإيميله من زر Share.","ما قدرنا نتصل بخوادم اللعب. تأكد من النت وحدّث الصفحة، أو جرّب شبكة ثانية.")
r("""<div><h2 style="font-size:20px">غرف مفتوحة الحين</h2><div id="rooms"></div></div>""","""<div id="rooms" hidden></div>""")
r("خل خويك يفتح اللعبة ويضغط على غرفتك، أو يكتب الكود.","أرسل الرابط لخويك ويدخل معك على طول، أو يكتب الكود.")
r("""<div id="lob" class="stk"></div>""","""<div id="lob" class="stk"></div>${S.net.host?B('inv','أرسل الرابط لخويك'):''}""")
r(" mk(){",""" async inv(){const u=location.href.split('#')[0]+'#'+S.net.code,b=$('[data-a=inv]');try{if(navigator.share)await navigator.share({title:'خمّن الشخص',text:'العب معي خمّن الشخص',url:u});else{await navigator.clipboard.writeText(u);b.textContent='انتسخ الرابط'}}catch(e){if(e?.name!='AbortError')open(`<div class="stk"><h2>انسخ الرابط</h2><input readonly id="lnk" dir="ltr" value="${esc(u)}">${X}</div>`)}},
 mk(){""")
# رابط الدعوة: index.html#1234
r("S.scr='pass';render();connect()}","S.scr='pass';const inv=/^#(\\d{4})$/.exec(location.hash)?.[1];if(inv){try{history.replaceState(null,'',location.pathname+location.search)}catch{}if(S.mode!='net'||S.net?.code!=inv){if(S.mode=='net'){S.mode='one';S.net=null}S.scr='online'}}render();if(inv&&S.scr=='online'){$('#cd').value=inv;$('#er').textContent='اكتب اسمك واضغط «ادخل الغرفة».'}connect()}")
r("<main id=\"app\">","<main id=\"app\">")
r("<script>{\n","<script>/*! MQTT.js 5.10.1, MIT License, https://github.com/mqttjs/MQTT.js */\n"+lib.replace('</script','<\\/script')+"\n</script>\n<script>\n"+open(h+'/net.js').read()+"</script>\n<script>{\n")
r('<meta name="claude:search"','<meta property="og:title" content="خمّن الشخص"><meta property="og:description" content="ادخل الغرفة والعب معي مباشرة"><meta name="description"')
d=os.path.join(os.path.dirname(h),'docs');os.makedirs(d,exist_ok=True);open(d+'/index.html','w').write(t)
