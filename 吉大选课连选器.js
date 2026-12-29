
// ==UserScript==
// @name         吉大选课 POST
// @namespace    local.jlu.enroll.direct.ts05G51001
// @version      1.14.514
// @description  手动单次提交，使用真实课程载荷，不自动重试（并非手动，并非单次）
// @match        https://icourses.jlu.edu.cn/xsxk/elective/grablessons*
// @run-at       document-idle
// @grant        GM_registerMenuCommand
// ==/UserScript==

(() => {
    'use strict';

    // ===== 每门课分别配置 =====
const originalOpen = XMLHttpRequest.prototype.open;
const originalSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader;
const originalSend = XMLHttpRequest.prototype.send;

let courseName = "whatever";
let clazzId = null;
let authorization = null;
let clazzType = null;
let input = null;

let clazzIdArray = [];
let authorizationArray = [];
let clazzTypeArray = [];
let inputArray = [];

let captured = 0;
let secretVal = input;

const originalFetch = window.fetch;

// 重写 fetch
window.fetch = async function (i, ...args) {
    const request = new Request(...args);

    if (
        request.url.includes('/xsxk/sc/clazz/addxk') &&
        request.method === 'POST'
    ) {
        authorizationArray[i] = request.headers.get('Authorization');

        request.clone().text().then(body => {
            const params = new URLSearchParams(body);
            inputArray[i] = params.get("secretVal");
        });

        console.log('捕获成功！');
    }

    return originalFetch.apply(this, args);
};

// 1. 监听请求
XMLHttpRequest.prototype.open = function (method, url, ...args) {
    this.isTarget =
        captured < 5 &&
        url.includes('/xsxk/sc/clazz/addxk') &&
        method.toUpperCase() === 'POST';

    return originalOpen.call(this, method, url, ...args);
};

// 2. 监听请求头
XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
    if (this.isTarget && name.toLowerCase() === 'authorization') {
        authorizationArray[captured + 1] = value;
    }

    return originalSetRequestHeader.call(this, name, value);
};

// 3. 监听请求体
XMLHttpRequest.prototype.send = function (body) {
    if (this.isTarget && captured < 5) {
        try {
            const data = new URLSearchParams(body);

            captured++;

            clazzIdArray[captured] = data.get('clazzId');
            clazzTypeArray[captured] = data.get('clazzType');
            inputArray[captured] = data.get('secretVal');

            if (captured === 5) {
                // 恢复原来的函数，停止监听
                XMLHttpRequest.prototype.open = originalOpen;
                XMLHttpRequest.prototype.setRequestHeader = originalSetRequestHeader;
                XMLHttpRequest.prototype.send = originalSend;
            }

            console.log('捕获成功！('+captured+'/5)');
            console.log(authorizationArray[captured], clazzIdArray[captured], clazzTypeArray[captured]);

        } catch (error) {
            console.log('请求体解析失败：', error);
        }
    }

    return originalSend.call(this, body);
};

console.log('捕获中');


   // secretVal 每次执行时输入，不写入脚本（已改为自动读取不用输入）
    // ==========================

    const batchId = '9ab1cdbc82d1419f9f0942fcc2c33768';
    const endpoint = 'https://icourses.jlu.edu.cn/xsxk/sc/clazz/addxk';
    let sending = false;

    GM_registerMenuCommand('POST 一次：' + courseName, async () => {
        if (sending) return;

        if (new URL(location.href).searchParams.get('batchId') !== batchId) {
            alert('选课批次不匹配，已停止。');
            return;
        }

        //支持直接输入原始载荷（支持个蛋，被我删了）

        let body = null;

        sending = true;

        try {




secretVal=input;
console.log('准备发送选课请求！');
let num = 0;
while(1){

for(let i=1;i<=5;i++){
    clazzType = clazzTypeArray[i];
    clazzId = clazzIdArray[i];
    secretVal = inputArray[i];
    authorization = authorizationArray[i];
    body = new URLSearchParams({
            clazzType,
            clazzId,
            secretVal
        });
fetch(i,endpoint, {
    method: 'POST',
    credentials: 'same-origin',

    headers: {
        'Accept': 'application/json, text/plain, */*',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': authorization.trim(),
        'batchid': batchId
    },

    body: body.toString(),
    redirect: 'error'
});




            console.log(input+'\n'+authorization+'\n');
            num+=1;
            console.log('成功发送选课请求'+num+'次！');
}
}





        } catch (error) {
            console.log('请求失败！');
        } finally {
            sending = false;
        }
    });

})();