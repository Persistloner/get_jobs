package com.getjobs.worker.boss;

import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Frame;
import com.microsoft.playwright.Page;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;

@Slf4j
final class BossTextMessageSender {
    private static final String READ_MESSAGE_STATE = """
            message => {
              const root = document.querySelector('.chat-message .im-list')
                || document.querySelector('.chat-record');
              if (!root) return JSON.stringify({count: 0, sending: false, failed: false, rootFound: false});
              const normalize = value => (value || '').replace(/\\s+/g, ' ').trim();
              const matches = Array.from(root.querySelectorAll('li.message-item.item-myself'))
                .filter(item => {
                  const content = item.querySelector('.message-content');
                  return content && normalize(content.innerText || content.textContent) === normalize(message);
                });
              const last = matches.length ? matches[matches.length - 1] : null;
              if (!last) return JSON.stringify({count: 0, sending: false, failed: false, rootFound: true});
              const statusEl = last.querySelector('.message-status');
              const status = statusEl ? (statusEl.textContent || '').trim() : '';
              const classText = [last, ...last.querySelectorAll('*')]
                .map(el => typeof el.className === 'string' ? el.className : '')
                .join(' ').toLowerCase();
              const text = (last.textContent || '').trim();
              return JSON.stringify({
                count: matches.length,
                sending: /sending|send-progress/.test(classText) || /发送中/.test(text + status),
                failed: /send-fail|send-error|message-fail/.test(classText)
                  || /发送失败|重新发送|点击重试/.test(text + status),
                rootFound: true
              });
            }
            """;
    private static final long POLL_INTERVAL_MS = 100;

    private BossTextMessageSender() {}

    static boolean send(Page page, Locator input, Locator sendButton, String message, long timeoutMs) {
        int messagesBefore = readState(page, message).optInt("count", 0);
        input.fill(message);
        sendButton.click();

        long deadline = System.nanoTime() + timeoutMs * 1_000_000L;
        JSONObject lastState = null;
        while (System.nanoTime() < deadline && !page.isClosed()) {
            lastState = readState(page, message);
            int count = lastState.optInt("count", 0);
            if (count > messagesBefore) {
                if (lastState.optBoolean("failed", false)) {
                    log.warn("聊天记录显示文本消息发送失败：{}", lastState);
                    return false;
                }
                if (!lastState.optBoolean("sending", false)) return true;
            }
            page.waitForTimeout(POLL_INTERVAL_MS);
        }
        log.warn("点击发送后未能在{}秒内确认本人聊天记录收到消息，按失败处理；最后状态：{}",
                timeoutMs / 1000.0, lastState != null ? lastState : "未找到聊天记录");
        return false;
    }

    private static JSONObject readState(Page page, String message) {
        JSONObject bestState = null;
        try {
            for (Frame frame : page.frames()) {
                try {
                    JSONObject state = new JSONObject(String.valueOf(frame.evaluate(READ_MESSAGE_STATE, message)));
                    if (state.optInt("count", 0) > 0) {
                        return state;
                    }
                    if (state.optBoolean("rootFound", false)) {
                        bestState = state;
                    }
                } catch (RuntimeException detachedFrame) {
                    log.debug("读取文本消息发送状态时 frame 已失效：{}", detachedFrame.getMessage());
                }
            }
        } catch (RuntimeException error) {
            log.debug("读取文本消息发送状态失败：{}", error.getMessage());
        }
        if (bestState != null) return bestState;

        // Keep direct Page mocks and unusual contexts without frames observable as before.
        try {
            return new JSONObject(String.valueOf(page.evaluate(READ_MESSAGE_STATE, message)));
        } catch (RuntimeException error) {
            log.debug("读取主页面文本消息发送状态失败：{}", error.getMessage());
            return new JSONObject();
        }
    }
}
