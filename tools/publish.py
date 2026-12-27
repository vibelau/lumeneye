"""Render both locales from the same HTML and FAQ text. Requires beautifulsoup4."""
from pathlib import Path
from html import escape
import json
from bs4 import BeautifulSoup
base = Path(__file__).resolve().parents[1]
out = base/'docs'
url = 'https://vibelau.github.io/lumeneye/'
repo = 'https://github.com/vibelau/lumeneye'
langs = ('zh-CN','en')
pages = []
names = ('LumenEye for Mac｜等 AI 回复时，提醒你离屏休息','LumenEye for Mac | Eye break reminders while AI works')
descs = ('LumenEye 是 Mac 菜单栏休息提醒应用。趁 Codex、Claude Code 工作时远眺 35 秒，也能在输入停顿时提醒。免费试听九段自然录音，浏览西西里实拍。','LumenEye is a Mac menu bar app that times eye breaks around typing pauses and AI tasks. Try a 35-second guided break with Sicilian views and nine nature sounds.')
privacy = [
('哪些信息会离开 Mac？','What leaves your Mac?',
'LOLITA LTD 开发的 LumenEye 无需账户。桌面应用将偏好、计时与休息历史保存在本机。应用不向开发者上传这些记录，不包含第三方广告或分析 SDK，也不跨应用追踪你。用户主动导出文件、连接工具和使用网站的情况见下文。',
'LumenEye is developed by LOLITA LTD and needs no account. The Mac app keeps settings, timers and break history on the device. It does not upload those records to the developer, use advertising or analytics SDKs or track you across apps. Exports, optional integrations and the website are described below.'),
('计时和本机历史','Timers and local history',
'专注、休息、暂停原因和你填写的感受保存在本机数据库，用本地生成的随机标识区分记录。提醒会参考最近输入的时间和活动状态，无需记录键入的文字。前台应用名称与使用时长、浏览器扩展传入的域名统计默认关闭。开启域名统计后只保存域名和时长，不保存网页正文、路径或搜索词。',
'The local database stores focus periods, breaks, pause reasons, a random local identifier and any check-ins you make. Reminders use activity and input timing without logging typed text. App usage and domain logging are off by default. If enabled, a compatible browser extension can supply a domain for time tracking. Site records omit paths, searches and page content.'),
('可选权限','Optional permissions',
'日常定时无需摄像头。主动校准和开启眨眼识别时，画面只在本机实时分析，不保存、不上传。校准参数保存在 Mac。日历避让读取所选日历的忙碌时段。开启耳机动作检测后，应用可在伸展或散步时记录活动标记。你可以分别关闭这些功能，在 macOS「隐私与安全性」中撤回授权。',
'Regular breaks need no camera. Calibration and optional blink recognition process frames locally without saving or transmitting images. Calibration values stay on your Mac. Optional meeting detection checks busy periods on selected calendars. Supported headphones can supply movement signals for stretch and walking markers. Turn off these features or revoke permissions in macOS Privacy & Security.'),
('任务连接和自动化','Task connections and automations',
'启用任务连接时，本地工具会在内存中解析可能含消息的事件，只传递工具、状态和会话标识摘要给本机应用，不保存提问和回复。设置连接可能在你选择的目录中创建配置备份。仅开发版提供可选的桌面观察器，通过辅助功能检查受支持的应用、网站和生成按钮。Mac App Store 版不含该观察器。你指定的脚本、快捷指令与外部应用可能另行处理数据，请核对其权限和隐私政策。',
'An optional local helper parses task events in memory. The input may contain messages. Only the tool, status and a digest of the session ID are passed to the Mac app. Prompts and replies are not saved. Setup can create configuration backups in a folder you choose. Only the development build has an optional Accessibility observer for supported apps, sites and generation controls. The Mac App Store build omits this observer. Scripts, Shortcuts and external tools you select may handle data under their own policies.'),
('保留和删除','Retention and deletion',
'本机记录保留到你删除为止。「相机与隐私」可停用记录或移除校准值。「智能暂停」可清除最近任务用时，每个工具最多保存 20 次。要移除连接，请在原配置目录断开并按需清理备份。要清除休息历史，退出应用后在应用沙盒的 Data/Library/Application Support/LumenEye 文件夹中移除 events.db 及对应的 -wal、-shm 文件。请先备份需要保留的内容。自行导出的文件或导入的媒体副本需单独移除。',
'Local records remain until removed. Disable logging or remove calibration under Camera & Privacy. Clear task durations in Smart Pause, which keeps up to 20 per tool. Disconnect integrations in their original folders and remove unneeded backups. To clear break history, quit the app and remove events.db and its -wal and -shm files in Data/Library/Application Support/LumenEye in the app container. Back up what you need first. Remove exports and imported media copies separately.'),
('网页与支持','Website and support',
'网页演示不请求相机、麦克风或 AI 账户权限。音频和照片从本站加载。GitHub Pages 在提供网站服务时可能记录访问者 IP 等请求信息。GitHub Issues 为公开反馈区，发布内容会公开显示。请勿提交私人信息、配置文件、聊天记录或密钥。可通过支持页提出隐私问题。',
'The web demo does not request access to a camera, microphone or AI account. Media loads from this site. GitHub Pages may log request information such as IP addresses when serving pages. GitHub Issues is public. Never post personal data, configuration files, chats or keys. Use the support page for general privacy questions.')]
support = [
('如何开始第一次休息？','How do I take my first break?',
'在 Mac 菜单栏打开 LumenEye，点「立即休息」。日常默认专注 20 分钟，再远眺 20 秒。想先写完一句话，可在「设置 → 智能暂停 → 休息时机」选择「自然停顿」。',
'Open LumenEye in the menu bar and choose Start break. The default timer suggests a 20-second break after 20 minutes. To finish your sentence first, choose Natural pauses in Settings → Smart Pause.'),
('等 AI 时怎样离开屏幕？','Can I step away while AI works?',
'在「智能暂停」中选择 AI 等候并按提示连接 Codex 或 Claude Code。选择对应工具的配置目录，确认并按工具要求重启。也可以从菜单栏选「离屏等候」。若没有收到结束或审批事件，请检查该工具是否允许连接。未连接时的本机活动估计可能漏报。收到结束事件不代表任务成功。Mac App Store 版不含开发版的辅助功能观察器。',
'Choose AI wait in Smart Pause and connect Codex or Claude Code. Select the tool’s configuration folder, confirm the connection and restart the tool if required. You can also choose AI wait in the menu bar. Check hook permissions if you miss an alert. Activity estimates can be inaccurate. An end event does not verify success. The Accessibility observer is available only in the development build.'),
('怎样换风景和声音？','How do I change a scene?',
'在「设置 → 声音」点照片选一组声景。点右下角播放键可以试听 8 秒，保留原选择。听不到声音时，检查「启用声音」「短休时播放声景」和 Mac 输出音量。选「无背景声」可以只保留提示音。',
'Select a photo under Settings → Sound to choose a scene. Use its play button for an eight-second preview without changing the selection. Check Enable sound, short-break ambience and Mac output volume if you hear nothing. Choose No ambience to keep cues only.'),
('Mac 版和网页有什么区别？','What can I do in the browser?',
'网页免费演示 35 秒引导、照片与录音，AI 状态为模拟。Mac 客户端支持 macOS 14 或更高版本的 Apple Silicon 和 Intel Mac，可在本机定时、连接工具并离线使用声景。Mac 版已提交 Apple 审核，尚未公开发售。',
'The free web demo offers a 35-second guide, photos and recordings. AI events are simulated. The Mac app supports Apple silicon and Intel Macs running macOS 14 or later, with local reminders, task connections and offline media. The Mac app has been submitted to Apple for review and is not on sale yet.'),
('版本记录','Version history',
'2026 年 12 月 27 日 · Mac 版 1.0 已提交审核。11 张西西里照片与 9 段自然声景联动。支持从声音或风景设置切换，覆盖眨眼除雾与离屏等候。',
'December 27, 2026 · Version 1.0 submitted to Apple for review. Eleven photographs of Sicily are paired with nine field recordings. Select a photo or sound to update the scene for blink breaks and AI waits.'),
('联系 LumenEye','Contact LumenEye',
'LumenEye 由 LOLITA LTD 开发。请在项目维护者 vibelau 的 GitHub Issues 反馈。说明 macOS 版本、LumenEye 版本和复现步骤即可。问题公开可见，请不要上传含个人信息的截图、聊天或诊断文件。',
'LumenEye is developed by LOLITA LTD. Contact the maintainer, vibelau, via GitHub Issues. Include your macOS version, LumenEye version and steps to reproduce the issue. Reports are public. Leave out private screenshots, conversations and diagnostic files.')]

def address(path, i):
    return url + ('en/' if i else '') + path

def render(path,i,title,description,doc,graph):
    link=address(path,i)
    pages.append(link)
    head=f'''<title>{escape(title)}</title>
<meta name="description" content="{escape(description)}">
<link rel="canonical" href="{link}">
<link rel="alternate" hreflang="zh-CN" href="{address(path,0)}">
<link rel="alternate" hreflang="en" href="{address(path,1)}">
<link rel="alternate" hreflang="x-default" href="{address(path,0)}">
<meta property="og:site_name" content="LumenEye">
<meta property="og:type" content="website">
<meta property="og:url" content="{link}">
<meta property="og:locale" content="{('zh_CN','en_US')[i]}">
<meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(description)}">
<meta property="og:image" content="{url}media/preview.jpg">
<meta property="og:image:alt" content="{('贝拉岛与 LumenEye 菜单栏','Isola Bella and the LumenEye menu bar')[i]}">
<meta name="twitter:card" content="summary_large_image">'''
    page={'@type':'WebPage','@id':link+'#page','name':title,'url':link,'description':description,'inLanguage':langs[i],'isPartOf':{'@id':url+'#site'},'about':{'@id':url+'#mac'}}
    site={'@type':'WebSite','@id':url+'#site','name':'LumenEye for Mac','url':url,'inLanguage':list(langs)}
    app={'@type':'SoftwareApplication','@id':url+'#mac','name':'LumenEye','alternateName':'LumenEye for Mac','url':address('',i),'description':descs[i],'applicationCategory':'ProductivityApplication','operatingSystem':'macOS 14+','processorRequirements':'Apple silicon or Intel','image':url+'media/preview.jpg','featureList':(['AI 等候','编程间隙','自然停顿','经典定时','离线自然声景'],['AI wait','Coding breaks','Natural pauses','Classic timer','Offline nature recordings'])[i],'sameAs':repo}
    org = {'@type':'Organization', 'name':'LOLITA LTD', '@id':url+'#developer'}
    site['publisher'] = app['publisher'] = org
    app['softwareHelp']={'@type':'WebPage','url':address('support/',i)}
    data=json.dumps({'@context':'https://schema.org','@graph':[site,app,page]+graph},ensure_ascii=False,indent=2)
    target=out/link.removeprefix(url)
    target.mkdir(exist_ok=True,parents=True)
    (target/'index.html').write_text(doc.replace('<!-- HEAD -->',head+'\n<script type="application/ld+json">'+data+'</script>'))

for i,lang in enumerate(langs):
    raw=(base/'tools/home.html').read_text()
    soup=BeautifulSoup(raw,'html.parser')
    soup.html['lang']=lang
    if i:
        for e in soup.select('[data-en]'): e.string=e['data-en']
        for key,attr in [('data-label','aria-label'),('data-alt','alt'),('data-en-src','src')]:
            for e in soup.select('['+key+']'): e[attr]=e[key]
        switch=soup.select_one('#language')
        switch['href']='../'
        switch['aria-label']='切换至中文'
        switch.span.string='中文'
        for sel,text in {'#menu-place':'Isola Bella','#place':'Isola Bella, Sicily','#ambient-label':'Play waves','#scene-place':'Isola Bella, Sicily','#scene-line':'Waves against the rocks.','#track':'Waves'}.items():
            soup.select_one(sel).string=text
        for e in soup.select('[src],[href]'):
            for attr in ('src','href'):
                if e.get(attr,'').startswith(('media/','mark.svg','style.css','waveforms.js','main.js')):
                    e[attr]='../'+e[attr]
    for e in soup.find_all(True):
        for key in ('data-en','data-label','data-alt','data-en-src'): e.attrs.pop(key,None)
    faq=[{'@type':'Question','name':d.summary.get_text(strip=True),'acceptedAnswer':{'@type':'Answer','text':d.p.get_text(strip=True)}} for d in soup.select('#faq details')]
    render('',i,names[i],descs[i],str(soup),[{'@type':'FAQPage','@id':address('',i)+'#faq','inLanguage':lang,'mainEntity':faq}])
    for route,heading,summary,rows in [
        ('privacy/',('隐私政策','Privacy policy'),('LumenEye 如何处理本机记录、权限、任务事件和网页访问。','How LumenEye handles local history, permissions, task events and web visits.'),privacy),
        ('support/',('使用与支持','Help and support'),('在 Mac 上设置休息提醒、连接 AI 工具、试听声景或联系维护者。','Set up breaks, connect AI tools, try soundscapes or contact the maintainer.'),support)]:
        ishelp=route=='support/'
        other='privacy/' if ishelp else 'support/'
        otherLabel=(('隐私政策','Privacy policy') if ishelp else ('使用与支持','Support'))[i]
        assets='../../' if i else '../'
        contact=f'<a href="{repo}/issues">{("公开反馈与支持","Public support on GitHub")[i]} ↗</a>'
        extra=f'<a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">{("GitHub 隐私声明","GitHub privacy statement")[i]} ↗</a>'
        article=''.join(f'<section><h2>{escape(row[i])}</h2><p>{escape(row[i+2])}</p></section>' for row in rows)
        doc=f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<!-- HEAD -->
<link rel="icon" href="{assets}mark.svg"><link rel="stylesheet" href="{assets}style.css?v=3"></head>
<body class="guide"><header><a class="wordmark" href="../"><img width="29" height="29" src="{assets}mark.svg" alt=""> LumenEye</a>
<a href="{address(route,1-i)}" hreflang="{langs[1-i]}">{("English","简体中文")[i]}</a></header>
<main><div class="panorama"><img src="{assets}media/IsolaBella.jpg" alt=""><h1>{heading[i]}</h1></div>
<article><p class="note">{("2026 年 12 月 27 日更新","Updated December 27, 2026")[i]} · LumenEye for Mac</p>
{article}<div class="resources">{contact}{'' if ishelp else extra}<a href="../{other}">{otherLabel}</a></div>
<a class="return" href="../#listen">← {('试听自然声景','Listen to the soundscapes')[i]}</a></article></main></body></html>'''
        render(route,i,heading[i]+' · LumenEye for Mac',summary[i],doc,[])
(out/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{link}</loc></url>\n' for link in pages)+'</urlset>\n')
(out/'llms.txt').write_text(f'''# LumenEye for Mac

> {descs[1]}

The web demo simulates task events. LOLITA LTD has submitted LumenEye 1.0 for Mac App Store review. It is not on sale yet. Launch pricing for the first 30 days is US$9.99 in the United States and CNY 48 in mainland China. One-time purchase, no subscription.

## English
- [Product and live demo]({url}en/)
- [Setup, version history and support]({url}en/support/)
- [Privacy]({url}en/privacy/)

## 简体中文
- [Mac 休息提醒和在线体验]({url})
- [使用、版本记录与支持]({url}support/)
- [隐私政策]({url}privacy/)

## Credits
- [Sicilian photography]({url}media/Photography.txt)
- [Field recordings from around the world]({url}media/FieldRecordings.txt)
''')
