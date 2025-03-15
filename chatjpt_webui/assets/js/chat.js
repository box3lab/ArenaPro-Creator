let rdlgtext="";
let dlgtext="";
let isReply=false;
function chat(
  Account,
  UserAgnet,
  nickname,
  avatar,
  jptlogo,
  labelChat = "",
  typeChat = 0,
  text = ""
) {
  if(isReply){
      vscode.postMessage({
        type: "errorChat",
        msg:"请等待上一次回答结束",
      });
    return;
  }
  isReply=true;
  let gptChatNewID;
  let gptChatNew;
  let chatreCode;
  let chatjptChat = document.getElementById("chatjptChat");
  let chatre = chatjptChat.value;
  if (chatre) {
    chatjptChat.value = "";
    chatjptChat.style.height = "23px";
  }
  if (text && text.length > 0) {
    if (typeChat >= 300 && typeChat <= 400) {
      chatreCode = "<p>" + chatre + `</p>`;
    } else {
      chatreCode =
        "<p style='margin-bottom: 7px;'>" +
        chatre +
        `</p><pre><code class="hljs language-TypeScript">${
          hljs.highlight(text, { language: "TypeScript" }).value
        }</code></pre>`;
    }
    chatre = chatre + "\n" + text;
  }
  if (typeChat === 90) {
    chatre = labelChat + "\n" + text;
  }
  if (!chatre) {
    return;
  }
  $("#messageContainer").append(`
    <div class="mb-2  w-full ">
    <div class="overflow-hidden break-words p-2 rounded-lg msg" style="background-color: #6b6b6b0a;">
        <div class="size-7 order-first aspect-square shrink-0 p-1 rounded-full flex items-center gap-2 "
            style="width: 100%!important;margin-bottom: 8px;">
            <img src="${avatar}"
                style="border-radius: 10px;">
            <p>${nickname}</p>
        </div>
        ${labelChat ? "<p class='labelChat'>" + labelChat : "<p>"}${
    chatreCode ?? chatre
  }</p>
    </div>
</div>`);
  scrollTop(true);

  gptChatNewID = parseInt(Date.now() / 1000);
  gptChatNew = Date.now();
  $("#messageContainer").append(`<div class="mb-2  w-full ">
     <div class="overflow-hidden break-words p-2  msg" style="border-top-left-radius: 0.5rem; border-top-right-radius: 0.5rem;background-color: #6b6b6b0a;">
        <div class="size-7 order-first aspect-square shrink-0 p-1 rounded-full flex items-center gap-2 "
            style="width: 100%!important;margin-bottom: 8px;">
              <img src="${jptlogo}">
            <p>Chat吉PT</p>
        </div>
        <div style="background-color: #9b9b9b0f; border-radius: 0.5rem;padding: 8px;margin-bottom:7px" ><h1  onclick="r_ac(this)" style="padding-bottom: 10px;padding-left: 8px; border-bottom: 2px solid var(--vscode-panel-border)">深度思考</h1>
        <div id="r-ai${gptChatNewID}" style="padding:7px"></div>
</div>
        <p id="ai${gptChatNewID}"></p>
    </div>
    <div class="w-full pl-4 pr-4  gap-2 " style="display: flex; justify-content: flex-start;align-items: center;height: 35px;margin-top: 2px;background-color: #9b9b9b0f;border-bottom-left-radius: 0.5rem; border-bottom-right-radius: 0.5rem;">
        <div id="aiMsg${gptChatNewID}" style="display: contents;"><svg t="1721549052623" class="fa fa-spinner rotate-icon icon"  viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5832" width="16" height="16"><path d="M827.211075 221.676536m-54.351151 0a54.351151 54.351151 0 1 0 108.702302 0 54.351151 54.351151 0 1 0-108.702302 0Z" fill="#ffffff" p-id="5833"></path><path d="M940.905298 515.399947m-67.086951 0a67.086952 67.086952 0 1 0 134.173903 0 67.086952 67.086952 0 1 0-134.173903 0Z" fill="#ffffff" p-id="5834"></path><path d="M829.755035 810.595334m-78.974766 0a78.974766 78.974766 0 1 0 157.949532 0 78.974766 78.974766 0 1 0-157.949532 0Z" fill="#ffffff" p-id="5835"></path><path d="M534.831643 928.64149m-91.48657 0a91.486571 91.486571 0 1 0 182.973141 0 91.486571 91.486571 0 1 0-182.973141 0Z" fill="#ffffff" p-id="5836"></path><path d="M243.780191 805.955407m-101.902408 0a101.902408 101.902408 0 1 0 203.804816 0 101.902408 101.902408 0 1 0-203.804816 0Z" fill="#ffffff" p-id="5837"></path><path d="M536.623615 107.870315m-107.854315 0a107.854315 107.854315 0 1 0 215.70863 0 107.854315 107.854315 0 1 0-215.70863 0Z" fill="#ffffff" p-id="5838"></path><path d="M243.780191 224.220497m-107.854315 0a107.854315 107.854315 0 1 0 215.70863 0 107.854315 107.854315 0 1 0-215.70863 0Z" fill="#ffffff" p-id="5839"></path><path d="M129.429978 512.008m-102.766395 0a102.766394 102.766394 0 1 0 205.532789 0 102.766394 102.766394 0 1 0-205.532789 0Z" fill="#ffffff" p-id="5840"></path></svg>生成中...</div>
    </div>
</div>`);
 rdlgtext="";
 dlgtext="";
  vscode.postMessage({
    type: "createChat",
    msg:chatre,
    chatType:typeChat ?? 200,
    gptChatNewID:gptChatNewID,
    gptChatNew:gptChatNew,
  });

}
function scrollTop(isCompulsionTop = false) {
  let scroll_to_bottom = document.getElementById("messageContainer");
  if (isCompulsionTop) {
    scroll_to_bottom.scrollTop = scroll_to_bottom.scrollHeight;
    return;
  }
  const scrollTop = scroll_to_bottom.scrollTop;
  const clientHeight = scroll_to_bottom.clientHeight;
  const scrollHeight = scroll_to_bottom.scrollHeight;
  if (scrollTop + clientHeight >= scrollHeight - 150) {
    scroll_to_bottom.scrollTop = scroll_to_bottom.scrollHeight;
  }
}

function getEncode64(str) {
  return btoa(
    encodeURIComponent(str).replace(
      /%([0-9A-F]{2})/g,
      function toSolidBytes(match, p1) {
        return String.fromCharCode("0x" + p1);
      }
    )
  );
}


function onMsg(data, gptChatNew, gptChatNewID,userId,msg) {
  const aiMsg = document.getElementById("aiMsg" + gptChatNewID);
  try {
    const gptelement = document.getElementById("ai" + gptChatNewID);
    const rgptelement = document.getElementById("r-ai" + gptChatNewID);

     rdlgtext += data.choices[0].delta.reasoning_content ?? "";
     dlgtext += data.choices[0].delta.content ?? "";

    // 缓存jQuery对象
    const $rAiElement = $("#r-ai" + gptChatNewID);
    const $aiElement = $("#ai" + gptChatNewID);

    if (data.choices[0].finish_reason) {
        isReply=false;
        rgptelement.innerHTML = marked.parse(rdlgtext);
        gptelement.innerHTML = marked.parse(dlgtext);
        $rAiElement.hide(500).data({ n: 0 });
        
        // 使用模板字符串
        aiMsg.innerHTML = `
            <svg t="1721549221074" class="icon" viewBox="0 0 1024 1024" version="1.1" 
                 xmlns="http://www.w3.org/2000/svg" p-id="8694" width="16" height="16">
                <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64z m0 820c-205.4 0-372-166.6-372-372 0-89 31.3-170.8 83.5-234.8l523.3 523.3C682.8 852.7 601 884 512 884z m288.5-137.2L277.2 223.5C341.2 171.3 423 140 512 140c205.4 0 372 166.6 372 372 0 89-31.3 170.8-83.5 234.8z"
                      p-id="8695" fill="#ffffff"></path>
            </svg>
            回答结束，耗时：${((Date.now() - gptChatNew) / 1000).toFixed(2)}s`;

        hljs.highlightAll();
        const pres = $aiElement.find("pre");
        const btn = `<div class="w-full pl-4 pr-4 gap-2" 
                          style="border-top-left-radius: 0.5rem; border-top-right-radius: 0.5rem;
                                 background: #0404043d; display: flex; justify-content:flex-end;
                                 align-items: center; height: 35px; border-bottom: 2px solid var(--vscode-panel-border);">
                         <button title="插入代码" class='codeCard' 
                                 onclick="vscode.postMessage({type:'insert',text:$(this).parent().parent().text()});">[...]</button>
                     </div>`;

        pres.each(function() {
            $(this).prepend(btn);
        });

        // 添加错误处理
        $.ajax("https://box3lab-api.fanhat.cn/v1/chat_completionslog", {
            method: "POST",
            data: JSON.stringify({
                uid: userId,
                time: gptChatNew,
                dlgtext: dlgtext,
                chat: msg,
            }),
            contentType: "application/json",
            headers: { "Content-Type": "application/json;charset=UTF-8" },
        }).fail((jqXHR, textStatus, errorThrown) => {
            console.error("日志提交失败:", textStatus, errorThrown);
        });
    } else {
        rgptelement.innerHTML = marked.parse(rdlgtext);
        gptelement.innerHTML = marked.parse(dlgtext);
        hljs.highlightAll();
    }
    scrollTop();

    }
    catch(err) {
      vscode.postMessage({
        type: "errorChat",
        msg: err.message,
      });
         aiMsg.innerHTML = `
            <svg t="1721549221074" class="icon" viewBox="0 0 1024 1024" version="1.1" 
                 xmlns="http://www.w3.org/2000/svg" p-id="8694" width="16" height="16">
                <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64z m0 820c-205.4 0-372-166.6-372-372 0-89 31.3-170.8 83.5-234.8l523.3 523.3C682.8 852.7 601 884 512 884z m288.5-137.2L277.2 223.5C341.2 171.3 423 140 512 140c205.4 0 372 166.6 372 372 0 89-31.3 170.8-83.5 234.8z"
                      p-id="8695" fill="#ffffff"></path>
            </svg>
            回答出错`;
    }
};