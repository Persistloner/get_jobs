package com.getjobs.application.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class GreetingMessageServiceTest {
    private final GreetingMessageService service = new GreetingMessageService(new ObjectMapper());

    @Test
    void parsesJsonArrayInOrder() {
        assertEquals(List.of("第一段", "第二段"),
                service.parse("[\"第一段\",\"第二段\"]"));
    }

    @Test
    void parsesLegacyTextAsOneSegment() {
        assertEquals(List.of("旧话术"), service.parse("旧话术"));
    }

    @Test
    void rejectsBlankSegment() {
        assertThrows(IllegalArgumentException.class,
                () -> service.validate(List.of("第一段", " ")));
    }

    @Test
    void encodesTrimmedSegmentsAsJson() {
        assertEquals("[\"第一段\",\"第二段\"]",
                service.encode(List.of(" 第一段 ", "第二段")));
    }
}
