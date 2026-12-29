// ==UserScript==
// @name         吉大选课请求观察器（安全开源版）
// @namespace    local.jlu.enroll.observer
// @version      1.0.0
// @description  只观察页面正常发出的选课请求；不发送请求、不自动选课、不保存凭证
// @match        https://icourses.jlu.edu.cn/xsxk/elective/grablessons*
// @run-at       document-idle
// @grant        GM_registerMenuCommand
// ==/UserScript==

(() => {
    'use strict';

    // 只观察这个接口，不主动访问它。
    const targetPath = '/xsxk/sc/clazz/addxk';

    // 最多观察 5 次，然后自动恢复原函数。
    const maxCaptures = 5;
    let captured = 0;
    let listening = true;

    // 保存浏览器原本的函数，以便停止监听时恢复。
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;

    function stopListening() {
        if (!listening) return;

        listening = false;
        XMLHttpRequest.prototype.open = originalOpen;
        XMLHttpRequest.prototype.send = originalSend;

        console.log('[选课观察器] 已停止监听，原始 XMLHttpRequest 函数已恢复。');
    }

    // 记录每个 XHR 是否属于目标请求。
    XMLHttpRequest.prototype.open = function (method, url, ...args) {
        this.__courseObserverIsTarget =
            listening &&
            String(method).toUpperCase() === 'POST' &&
            String(url).includes(targetPath);

        return originalOpen.call(this, method, url, ...args);
    };

    // 只读取课程编号和课程类型；
    // 不读取或输出 Authorization、secretVal 等凭证。
    XMLHttpRequest.prototype.send = function (body) {
        if (listening && this.__courseObserverIsTarget) {
            try {
                const params = new URLSearchParams(
                    typeof body === 'string' ? body : ''
                );

                const clazzId = params.get('clazzId');
                const clazzType = params.get('clazzType');

                captured++;

                console.log(
                    `[选课观察器] 捕获到页面正常发出的请求（${captured}/${maxCaptures}）`
                );

                console.log({
                    clazzId: clazzId,
                    clazzType: clazzType
                });

                if (captured >= maxCaptures) {
                    stopListening();
                }
            } catch (error) {
                // 不输出请求体，避免意外泄露其中的凭证。
                console.warn('[选课观察器] 无法解析请求参数。');
            }
        }

        // 原样交还给浏览器处理。
        return originalSend.call(this, body);
    };

    // 注册手动停止命令。
    GM_registerMenuCommand('停止选课请求监听', stopListening);

    console.log(
        '[选课观察器] 已启动。请通过网页原有界面正常操作；本脚本只观察，不会代替你选课。'
    );
})();