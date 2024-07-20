function chat(AccountToken, UserAgnet, jptlogo) {
    let gptChatNewID;
    let chatre = document.getElementById('chatjptChat').value;

    document.getElementById('chatjptChat').value = '';
    document.getElementById('chatjptChat').style.height = 23 + 'px';


    if (!chatre) { return; }

    $("#messageContainer").append(`
    <div class="mb-2  w-full ">
    <div class="overflow-hidden break-words p-2 rounded-lg msg" style="background-color: #ffffff0a;">
        <div class="size-7 order-first aspect-square shrink-0 p-1 rounded-full flex items-center gap-2 "
            style="width: 100%!important;margin-bottom: 8px;">
            <img src="https://assets.box3.fun/avatar/img/x3Xat838noRKA6pxVIOo9N9j4HC01FsNCxg7ITmHo2o.png"
                style="border-radius: 10px;">
            <p>冷鱼与热猫</p>
        </div>
        <p>${chatre}</p>
    </div>
</div>`);

    // 向服务器发送请求，开始对话。
    $.ajax('https://api.box3lab.com/v1/dao3_dialogueplugins', {
        method: 'POST',
        data: JSON.stringify({ "chat": chatre }),
        contentType: "application/json",
        headers: {
            "X-Pgaot-Token": AccountToken,
            "X-Pgaot-Key": UserAgnet
        },
        success: (result) => {
            let json = JSON.parse(result);
            // 根据服务器返回的代码处理对话结果。
            if (json.code === 200) {
                gptChatNewID = parseInt(Date.now() / 1000);
                $("#messageContainer").append(`
<div class="mb-2  w-full ">
    <div class="overflow-hidden break-words p-2 rounded-lg msg" style="background-color: #ffffff0a;">
        <div class="size-7 order-first aspect-square shrink-0 p-1 rounded-full flex items-center gap-2 "
            style="width: 100%!important;margin-bottom: 8px;">
            <img src="${jptlogo}">
            <p>Chat吉PT</p>
        </div>
        <p id="ai${gptChatNewID}"></p>
    </div>
</div>`);


                let gptelement = document.getElementById('ai' + gptChatNewID);
                let dlgtext = '';
                // 使用Server-Sent Events接收实时的对话内容。
                const eventSource = new EventSource('https://api.box3lab.com/v1/chatjpt2?uid=' + json.uid + '&time=' + json.time);
                eventSource.onmessage = function (event) {
                    const data = JSON.parse(event.data);
                    dlgtext += data.choices[0].delta.content ?? '';
                    // 当对话结束时，处理最终的对话结果。
                    if (data.choices[0].finish_reason) {
                        eventSource.close();
                        gptelement.innerHTML = marked.parse(dlgtext);
                        hljs.highlightAll();
                        // 记录对话日志。
                        $.ajax('https://api.box3lab.com/v1/chat_completionslog', {
                            method: 'POST',
                            data: JSON.stringify({ "uid": json.uid, "time": json.time, "dlgtext": dlgtext, "chat": json.chat }),
                            contentType: "application/json",
                            headers: { "Content-Type": "application/json;charset=UTF-8" },
                            success: (result) => {

                            }
                        });
                    } else {
                        gptelement.innerHTML = marked.parse(dlgtext);
                        hljs.highlightAll();
                    }
                    scrollTop();
                };
            }

        },
        error: (err) => {

        }
    });
}
function scrollTop() {
    let scroll_to_bottom = document.getElementById('messageContainer');
    scroll_to_bottom.scrollTop = scroll_to_bottom.scrollHeight;
}
