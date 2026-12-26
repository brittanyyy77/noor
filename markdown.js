/* noor markdown.js — simple markdown to HTML */
function md(text){
if(!text)return "";
return text
.replace(/```([\s\S]*?)```/g,"<pre><code>$1</code></pre>")
.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>")
.replace(/\*(.+?)\*/g,"<em>$1</em>")
.replace(/`([^`]+)`/g,"<code style=background:#f0f5fa;padding:1px 4px;border-radius:4px;font-size:13px>$1</code>")
.replace(/^### (.+)$/gm,"<div style=font-size:14px;font-weight:700;margin:8px_0_4px>$1</div>")
.replace(/^## (.+)$/gm,"<div style=font-size:15px;font-weight:700;margin:10px_0_4px>$1</div>")
.replace(/^# (.+)$/gm,"<div style=font-size:16px;font-weight:700;margin:12px_0_4px>$1</div>")
.replace(/^- (.+)$/gm,"<div style=padding-left:12px>&#8226; $1</div>")
.replace(/\n/g,"<br>");
}
