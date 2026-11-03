# Fixed Segmented Greetings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove AI from Boss first-contact messaging and let users configure ordered message segments that are sent immediately one by one, while preserving job search and repeat-chat behavior.

**Architecture:** Reuse `boss_config.say_hi` as a JSON string array with legacy plain-text fallback. Add parsing and validation at the Boss service boundary, make the Boss worker send each parsed segment through the existing chat input/send controls, and replace the AI page with a fixed-message editor. Keep legacy AI persistence/API classes for database compatibility but remove their use from delivery and remove AI credentials from the environment page.

**Tech Stack:** Spring Boot 3.5, Java 21, MyBatis-Plus, SQLite, Playwright, Next.js/React/TypeScript, Gradle, JUnit 5.

## Global Constraints

- First-contact messages are sent in configured order with no extra delay between segments.
- Empty message lists and empty segments are rejected by the backend and frontend.
- Legacy plain-text `boss_config.say_hi` values load as one segment.
- Repeat-chat messages remain the existing per-line random messages.
- AI must not be called by the delivery path.
- Do not upload `db/getjobs.db`, `browser-data`, `.env`, credentials, or resumes.

### Task 1: Add tested message-segment parsing and validation

**Files:**
- Create: `src/main/java/com/getjobs/application/service/GreetingMessageService.java`
- Create: `src/test/java/com/getjobs/application/service/GreetingMessageServiceTest.java`

**Interfaces:**
- Produces `List<String> parse(String raw)` for JSON arrays and legacy plain text.
- Produces `String encode(List<String> messages)` that trims values and returns a JSON array.
- Produces `void validate(List<String> messages)` that throws `IllegalArgumentException` for null, empty, or blank segments.

- [ ] **Step 1: Write failing unit tests**

```java
@Test void parsesJsonArrayInOrder() { assertEquals(List.of("第一段", "第二段"), service.parse("[\"第一段\",\"第二段\"]")); }
@Test void parsesLegacyTextAsOneSegment() { assertEquals(List.of("旧话术"), service.parse("旧话术")); }
@Test void rejectsBlankSegment() { assertThrows(IllegalArgumentException.class, () -> service.validate(List.of("第一段", " "))); }
@Test void encodesTrimmedSegmentsAsJson() { assertEquals("[\"第一段\",\"第二段\"]", service.encode(List.of(" 第一段 ", "第二段"))); }
```

- [ ] **Step 2: Run the focused test and confirm it fails because the service does not exist**

Run: `.\gradlew.bat test --tests '*GreetingMessageServiceTest'`

- [ ] **Step 3: Implement the minimal parser, encoder, and validator using the existing Jackson `ObjectMapper` dependency**

- [ ] **Step 4: Run the focused test and confirm it passes**

- [ ] **Step 5: Commit**

```powershell
git add src/main/java/com/getjobs/application/service/GreetingMessageService.java src/test/java/com/getjobs/application/service/GreetingMessageServiceTest.java
git commit -m "✨ add greeting message validation."
```

### Task 2: Integrate fixed messages into Boss configuration and API validation

**Files:**
- Modify: `src/main/java/com/getjobs/application/service/BossService.java`
- Modify: `src/main/java/com/getjobs/application/controller/BossConfigController.java`
- Modify: `src/main/java/com/getjobs/worker/boss/BossConfig.java`
- Modify: `src/main/java/com/getjobs/worker/service/BossJobService.java`
- Test: `src/test/java/com/getjobs/application/service/BossRepeatChatConfigTest.java`

**Interfaces:**
- `BossConfig.getGreetingMessages()` returns parsed first-contact segments.
- `BossService.saveOrUpdateFirstSelective` validates and JSON-encodes non-null `sayHi` before persistence.
- `BossService.loadBossConfig` exposes legacy-compatible `sayHi` and parsed greeting messages.

- [ ] **Step 1: Add failing tests for JSON persistence, legacy loading, and empty-message rejection**

- [ ] **Step 2: Run the focused tests and confirm the new assertions fail**

Run: `.\gradlew.bat test --tests '*BossRepeatChatConfigTest'`

- [ ] **Step 3: Add the service dependency and implement validation/encoding at the save boundary**

- [ ] **Step 4: Add parsed-message access to `BossConfig` and load it from `BossService`**

- [ ] **Step 5: Make `BossConfigController.updateConfig` return HTTP 400 with a clear message when `sayHi` is empty or contains an empty segment**

- [ ] **Step 6: Add a preflight check in `BossJobService` so direct API calls cannot start a Boss task without valid fixed messages**

- [ ] **Step 7: Run all focused backend tests and confirm they pass**

- [ ] **Step 8: Commit**

```powershell
git add src/main/java/com/getjobs/application/service/BossService.java src/main/java/com/getjobs/application/controller/BossConfigController.java src/main/java/com/getjobs/worker/boss/BossConfig.java src/main/java/com/getjobs/worker/service/BossJobService.java src/test/java/com/getjobs/application/service/BossRepeatChatConfigTest.java
git commit -m "✨ validate fixed greeting configuration."
```

### Task 3: Send first-contact segments and remove AI decisioning from Boss delivery

**Files:**
- Modify: `src/main/java/com/getjobs/worker/boss/Boss.java`
- Create or modify: `src/test/java/com/getjobs/worker/boss/BossGreetingMessageTest.java`

**Interfaces:**
- Boss first-contact flow uses `config.getGreetingMessages()` and sends every segment through the existing input locator and send-button selector.
- Repeat-chat branch continues to use `randomRepeatChatMessage()` exactly once.

- [ ] **Step 1: Write a failing test around the extracted message-send helper, asserting ordered sends and stop-on-failure**

- [ ] **Step 2: Run the focused test and confirm it fails before the helper exists**

- [ ] **Step 3: Extract a small helper that fills and sends each message in order, returning false after the first failed send**

- [ ] **Step 4: Replace `generateAiMessage` use in the first-contact branch with the fixed-message helper; remove the AI skip decision from this path**

- [ ] **Step 5: Run Boss worker tests and confirm repeat-chat tests remain green**

- [ ] **Step 6: Commit**

```powershell
git add src/main/java/com/getjobs/worker/boss/Boss.java src/test/java/com/getjobs/worker/boss/BossGreetingMessageTest.java
git commit -m "✨ send ordered fixed greeting segments."
```

### Task 4: Replace the AI page with a fixed-message segment editor

**Files:**
- Modify: `front/app/ai-config/page.tsx`
- Modify: `front/app/boss/page.tsx`
- Modify: `front/app/components/Sidebar.tsx`

**Interfaces:**
- The fixed-message page reads `GET /api/boss/config`, parses `config.sayHi`, and saves `PUT /api/boss/config` with encoded JSON `sayHi`.
- The editor supports add, delete, and move up/down operations and rejects blank segments before request submission.

- [ ] **Step 1: Add a focused frontend test or type-check fixture for parsing legacy text and JSON arrays**

- [ ] **Step 2: Run the frontend check and confirm the new behavior is absent**

Run: `corepack pnpm --dir front exec tsc --noEmit`

- [ ] **Step 3: Replace AI fields, AI toggle, and AI copy with the fixed-message editor and validation feedback**

- [ ] **Step 4: Remove the duplicate single-message editor from the Boss page while retaining repeat-chat controls**

- [ ] **Step 5: Rename sidebar text from AI configuration to fixed greeting configuration**

- [ ] **Step 6: Run TypeScript validation and frontend lint**

- [ ] **Step 7: Commit**

```powershell
git add front/app/ai-config/page.tsx front/app/boss/page.tsx front/app/components/Sidebar.tsx
git commit -m "✨ add fixed greeting segment editor."
```

### Task 5: Remove unused AI credential controls and update documentation

**Files:**
- Modify: `front/app/env-config/page.tsx`
- Modify: `front/app/components/Sidebar.tsx`
- Modify: `README.md`
- Modify: `src/main/resources/defaults/page-config.json`

**Interfaces:**
- Environment page preserves `HOOK_URL` and `BOT_IS_SEND` while no longer displaying or submitting AI credentials.
- README describes fixed segmented greetings and no longer instructs users to configure AI for delivery.
- Default config stores `say_hi` as a JSON array with at least one non-empty segment and leaves AI seed data unused for compatibility.

- [ ] **Step 1: Add/update static checks for the environment page and default configuration**

- [ ] **Step 2: Remove `BASE_URL`, `API_KEY`, and `MODEL` state, inputs, and save payload fields from the environment page**

- [ ] **Step 3: Update the default greeting seed and user-facing documentation**

- [ ] **Step 4: Run frontend and backend checks**

- [ ] **Step 5: Commit**

```powershell
git add front/app/env-config/page.tsx front/app/components/Sidebar.tsx README.md src/main/resources/defaults/page-config.json
git commit -m "📝 document fixed greeting workflow."
```

### Task 6: Full verification and branch update

**Files:**
- Modify: none unless verification exposes a defect.

- [ ] **Step 1: Run backend unit tests**

Run: `.\gradlew.bat test`

- [ ] **Step 2: Run frontend type-check and lint**

Run: `corepack pnpm --dir front exec tsc --noEmit` and `corepack pnpm --dir front lint`

- [ ] **Step 3: Run a backend build with the existing static frontend distribution**

Run: `.\gradlew.bat bootJar -x buildFrontend`

- [ ] **Step 4: Review `git diff --check`, status, and changed-file list**

- [ ] **Step 5: Push `codex/my-version` to the existing GitHub Fork**

```powershell
git push
```
