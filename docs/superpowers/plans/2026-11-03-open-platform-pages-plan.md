# Open Platform Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a button to each recruitment platform page that navigates its persistent automation tab to the platform site for login and manual inspection.

**Architecture:** Add one backend navigation endpoint accepting a validated platform name and execute navigation on the Playwright thread. Add a shared client helper and platform-specific header buttons that call the endpoint and show success or failure feedback.

**Tech Stack:** Spring Boot, Playwright Java, Next.js, React, TypeScript.

## Global Constraints

- Navigation must use the existing persistent `browser-data` context so login state remains usable by delivery tasks.
- The button only opens/navigates a platform page; it must not start delivery or submit any job application.
- Unsupported platform names return HTTP 400 with a readable message.

---

### Task 1: Backend platform navigation endpoint

**Files:**
- Modify: `src/main/java/com/getjobs/application/controller/PlaywrightController.java`
- Modify: `src/main/java/com/getjobs/worker/manager/PlaywrightManager.java`
- Test: `src/test/java/com/getjobs/application/controller/PlaywrightControllerTest.java`

**Interfaces:**
- Add `PlaywrightManager.openPlatform(String platform)` returning the resulting page URL.
- Add `GET /api/playwright/open-platform?platform=boss|liepin|51job|zhilian` returning `{success, platform, url}`.

- [x] **Step 1: Add platform URL mapping and navigation method.**
- [x] **Step 2: Add controller validation and HTTP error handling.**
- [x] **Step 3: Add unit coverage for supported and unsupported platform names.**
- [x] **Step 4: Run the focused backend test.**

### Task 2: Add buttons to all platform pages

**Files:**
- Modify: `front/app/boss/page.tsx`
- Modify: `front/app/liepin/page.tsx`
- Modify: `front/app/51job/page.tsx`
- Modify: `front/app/zhilian/page.tsx`

**Interfaces:**
- Each page calls `GET ${API_BASE}/api/playwright/open-platform?platform=<name>` and shows a temporary loading state plus an alert on failure.

- [x] **Step 1: Add the platform navigation handler and button to Boss.**
- [x] **Step 2: Add the same behavior to Liepin, 51job, and Zhilian.**
- [x] **Step 3: Run TypeScript and focused lint checks.**

### Task 3: Build and verify

**Files:**
- Generated: `src/main/resources/dist/` (ignored build output)

- [x] **Step 1: Build the frontend and copy static output.**
- [x] **Step 2: Run backend tests, TypeScript check, and `git diff --check`.**
- [x] **Step 3: Build `bootJar -x buildFrontend` and confirm the endpoint is available.**
