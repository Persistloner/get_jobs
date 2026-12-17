package com.getjobs.worker.boss;

import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.Frame;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class BossTextMessageSenderTest {
    @Test
    void confirmsMessageWhenChatHistoryIsInsideFrame() {
        Page page = mock(Page.class);
        Frame mainFrame = mock(Frame.class);
        Frame chatFrame = mock(Frame.class);
        Locator input = mock(Locator.class);
        Locator send = mock(Locator.class);
        when(page.frames()).thenReturn(java.util.List.of(mainFrame, chatFrame));
        when(mainFrame.evaluate(anyString(), eq("您好")))
                .thenReturn("{\"count\":0,\"sending\":false,\"failed\":false,\"rootFound\":false}");
        when(chatFrame.evaluate(anyString(), eq("您好")))
                .thenReturn("{\"count\":0,\"sending\":false,\"failed\":false,\"rootFound\":true}")
                .thenReturn("{\"count\":1,\"sending\":false,\"failed\":false,\"rootFound\":true}");

        assertTrue(BossTextMessageSender.send(page, input, send, "您好", 500));

        verify(input).fill("您好");
        verify(send).click();
    }

    @Test
    void confirmsMessageInOwnChatHistoryAfterClick() {
        Page page = mock(Page.class);
        Locator input = mock(Locator.class);
        Locator send = mock(Locator.class);
        when(page.evaluate(anyString(), eq("您好")))
                .thenReturn("{\"count\":0,\"sending\":false,\"failed\":false}")
                .thenReturn("{\"count\":1,\"sending\":false,\"failed\":false}");

        assertTrue(BossTextMessageSender.send(page, input, send, "您好", 500));

        verify(input).fill("您好");
        verify(send).click();
    }

    @Test
    void treatsClickWithoutOwnChatHistoryAsFailure() {
        Page page = mock(Page.class);
        Locator input = mock(Locator.class);
        Locator send = mock(Locator.class);
        when(page.evaluate(anyString(), eq("您好")))
                .thenReturn("{\"count\":0,\"sending\":false,\"failed\":false}");

        assertFalse(BossTextMessageSender.send(page, input, send, "您好", 200));

        verify(input).fill("您好");
        verify(send).click();
    }

    @Test
    void treatsExplicitFailureStateAsFailure() {
        Page page = mock(Page.class);
        Locator input = mock(Locator.class);
        Locator send = mock(Locator.class);
        when(page.evaluate(anyString(), eq("您好")))
                .thenReturn("{\"count\":0,\"sending\":false,\"failed\":false}")
                .thenReturn("{\"count\":1,\"sending\":false,\"failed\":true}");

        assertFalse(BossTextMessageSender.send(page, input, send, "您好", 500));
    }
}
