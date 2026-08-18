import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { MemoryRouter } from "react-router-dom";

import { App } from "./App";
import { getFixtureMutationLog, resetFixtureApi } from "./shared/api/fixture";

const alignmentPath = "/alignments/40000000-0000-0000-0000-000000000001";
const exactQuote = "브라우저 확장 기능은 MVP 범위에 포함되지 않습니다.";

function renderApp(path: string) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  resetFixtureApi();
  window.sessionStorage.clear();
});

afterEach(() => cleanup());

describe("React desktop product surface", () => {
  test("prioritizes direct conflicts before missing alignment on the dashboard", async () => {
    renderApp("/memory");

    expect(await screen.findByRole("heading", { name: "Project Memory" })).toBeVisible();
    const priorityList = screen.getByLabelText("Alignment priority");
    const items = within(priorityList).getAllByRole("link");

    expect(items[0]).toHaveTextContent("PR #7");
    expect(items[0]).toHaveTextContent("Direct Conflict");
    expect(items[1]).toHaveTextContent("Missing Alignment");
    expect(priorityList).not.toHaveTextContent("Aligned");
  });

  test("reveals exact evidence and the source URL from Alignment Diff", async () => {
    renderApp(alignmentPath);

    expect(await screen.findByRole("heading", { name: "Alignment Diff" })).toBeVisible();
    expect(screen.queryByRole("link", { name: /원본 소스 url 열기/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "소스 근거 보기" }));

    const sourceLink = await screen.findByRole("link", { name: /원본 소스 url 열기/i });
    expect(sourceLink).toHaveAttribute("href", expect.stringContaining("github.com"));
    expect(sourceLink.closest("div")).toHaveTextContent(exactQuote);
  });

  test("updates the graph detail when a relevant node is selected", async () => {
    renderApp("/graph?focus=50000000-0000-0000-0000-000000000002");

    expect(await screen.findByRole("heading", { name: "Knowledge Graph" })).toBeVisible();
    const taskNode = await screen.findByText("확장 동기화 기능 추가");
    fireEvent.click(taskNode);

    expect(await screen.findByRole("heading", { name: "확장 동기화 기능 추가" })).toBeVisible();
    expect(screen.getByRole("link", { name: /alignment diff 열기/i })).toBeVisible();
  });

  test("shows original evidence inside Context Passport only after its toggle", async () => {
    renderApp(alignmentPath);

    const passport = await screen.findByRole("complementary", { name: "Context Passport" });
    expect(within(passport).queryByText(exactQuote)).not.toBeInTheDocument();

    const originalToggle = await within(passport).findByRole("checkbox", {
      name: "Passport에 원문 근거 표시",
    });
    fireEvent.click(originalToggle);

    expect(await within(passport).findByText(exactQuote)).toBeVisible();
  });

  test("submits Handshake and Override through separate forms and requests", async () => {
    renderApp(alignmentPath);

    const handshakeButton = await screen.findByRole("button", { name: "Handshake 기록" });
    const overrideButton = screen.getByRole("button", { name: "Override 제출" });
    expect(handshakeButton.closest("form")).not.toBe(overrideButton.closest("form"));

    fireEvent.click(handshakeButton);
    await waitFor(() => expect(getFixtureMutationLog()).toEqual(["handshake"]));
    expect(await screen.findByText(/handshake가 append-only 근거로 기록되었습니다/i)).toBeVisible();

    fireEvent.change(screen.getByLabelText(/override 사유/i), {
      target: { value: "The proposed change is documentation-only and does not add extension sync." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Override 제출" }));

    await waitFor(() => expect(getFixtureMutationLog()).toEqual(["handshake", "override"]));
    expect(await screen.findByText(/이전 근거를 삭제하지 않고 override가 기록되었습니다/i)).toBeVisible();
  });
});
