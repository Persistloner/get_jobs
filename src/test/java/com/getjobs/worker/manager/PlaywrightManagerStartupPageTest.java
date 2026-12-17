package com.getjobs.worker.manager;

import com.microsoft.playwright.BrowserContext;
import com.microsoft.playwright.Page;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.*;

class PlaywrightManagerStartupPageTest {
    @Test
    void resetsOneRestoredPageAndClosesOtherRestoredPages() {
        BrowserContext context = mock(BrowserContext.class);
        Page restoredPlatformPage = mock(Page.class);
        Page extraRestoredPage = mock(Page.class);
        when(context.pages()).thenReturn(List.of(restoredPlatformPage, extraRestoredPage));

        Page result = PlaywrightManager.createBlankIdlePage(context, 15_000);

        assertSame(restoredPlatformPage, result);
        verify(restoredPlatformPage).navigate("about:blank");
        verify(restoredPlatformPage).setDefaultTimeout(15_000);
        verify(extraRestoredPage).close();
        verify(context, never()).newPage();
    }
}
