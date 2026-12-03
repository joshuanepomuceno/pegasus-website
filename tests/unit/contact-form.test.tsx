// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ContactForm } from "@/components/contact/contact-form";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Name"), "Maria Santos");
  await user.type(screen.getByLabelText("Work email"), "maria@example.com");
  await user.type(screen.getByLabelText(/Message/), "We would like to learn more about your products.");
  await user.click(screen.getByRole("checkbox"));
}

describe("ContactForm", () => {
  it("preselects a validated interest", () => {
    render(<ContactForm initialInterest="tarapickle" />);
    expect(screen.getByLabelText<HTMLSelectElement>("Inquiry about").value).toBe("tarapickle");
  });

  it("preselects a quote request and adapts the labels", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<ContactForm initialInterest="hermes" initialRequestType="quote" />);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: /Request a quote/ }).checked).toBe(true);
    expect(screen.getByLabelText<HTMLSelectElement>("Quote for").value).toBe("hermes");
    await user.selectOptions(screen.getByLabelText(/Organization size/), "11-50");
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: "Request a quote" }));
    expect(await screen.findByText("Thank you — your quote request has been sent.")).toBeTruthy();
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({ requestType: "quote", orgSize: "11-50", interest: "hermes" });
  });

  it("shows accessible errors for invalid input without calling the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.click(screen.getByRole("button", { name: "Send message" }));
    const name = screen.getByLabelText("Name");
    expect(name).toHaveProperty("ariaInvalid", "true");
    expect(screen.getByText("Please enter your name.")).toBeTruthy();
    expect(screen.getByText("Please acknowledge the privacy notice to continue.")).toBeTruthy();
    expect(document.activeElement).toBe(name);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows a failure message when delivery fails and does not confirm", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: false, error: "We couldn't send your message. Please try again later." }), { status: 502 }),
    ));
    const user = userEvent.setup();
    render(<ContactForm initialInterest="general" />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toHaveProperty("textContent", "We couldn't send your message. Please try again later.");
    expect(screen.queryByText(/has been sent/)).toBeNull();
  });

  it("handles network errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const user = userEvent.setup();
    render(<ContactForm initialInterest="general" />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/couldn't reach the server/);
  });

  it("confirms only after the server reports success", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<ContactForm initialInterest="hephaestus" />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Thank you — your message has been sent.")).toBeTruthy();
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({ interest: "hephaestus", privacyAcknowledged: true, email: "maria@example.com" });
  });
});
