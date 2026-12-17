package com.getjobs.application.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/** Parses and validates the ordered first-contact greeting messages. */
@Service
@RequiredArgsConstructor
public class GreetingMessageService {
    private final ObjectMapper objectMapper;

    /** JSON arrays are the new format; any non-JSON text remains one legacy message. */
    public List<String> parse(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        String trimmed = raw.trim();
        if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
            try {
                List<String> parsed = objectMapper.readValue(trimmed, new TypeReference<>() {});
                return parsed == null ? List.of() : parsed.stream()
                        .map(value -> value == null ? "" : value.trim())
                        .toList();
            } catch (Exception ignored) {
                // A legacy message may begin with '['; preserve it as plain text.
            }
        }
        return List.of(trimmed);
    }

    public String encode(List<String> messages) {
        validate(messages);
        try {
            List<String> normalized = new ArrayList<>(messages.size());
            for (String message : messages) {
                normalized.add(message.trim());
            }
            return objectMapper.writeValueAsString(normalized);
        } catch (Exception e) {
            throw new IllegalArgumentException("固定打招呼语无法保存", e);
        }
    }

    public void validate(List<String> messages) {
        if (messages == null || messages.isEmpty()
                || messages.stream().anyMatch(message -> message == null || message.isBlank())) {
            throw new IllegalArgumentException("固定打招呼语至少需要一段有效内容，且不能包含空段");
        }
    }
}
