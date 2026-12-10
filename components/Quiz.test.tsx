import { StrictMode } from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Quiz from "@/components/Quiz";
import { questions } from "@/lib/quiz";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const track = vi.fn();
vi.mock("@/lib/track", () => ({ track: (...a: unknown[]) => track(...a) }));

const events = () => track.mock.calls.map((c) => c[0]);

async function heading(i: number) {
  return screen.findByRole("heading", { level: 1, name: questions[i].text });
}

/** Answers questions from the current one to the end by clicking option `opt` each time. */
async function answerAll(user: ReturnType<typeof userEvent.setup>, opt = 0, from = 0) {
  for (let i = from; i < questions.length; i++) {
    await heading(i);
    await user.click(screen.getByRole("button", { name: new RegExp(escape(questions[i].options[opt].label)) }));
  }
  await screen.findByRole("heading", { name: /Hasilmu sudah siap/ });
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

beforeEach(() => {
  track.mockClear();
  window.history.replaceState(null, "", "/kuis");
});

describe("Quiz – answering", () => {
  it("shows question 1 and auto-advances after choosing", async () => {
    const user = userEvent.setup();
    render(<Quiz />);
    await heading(0);
    expect(screen.getByText("01 / 08", { exact: false })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Melihat diagram/ }));
    await heading(1);
    expect(events()).toEqual(["StartQuiz"]);
  });

  it("ignores rapid double clicks (does not skip a question)", async () => {
    const user = userEvent.setup();
    render(<Quiz />);
    await heading(0);
    const opt = screen.getByRole("button", { name: /Melihat diagram/ });
    await user.dblClick(opt);
    await heading(1);
    await new Promise((r) => setTimeout(r, 400));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(questions[1].text);
  });

  it("supports keyboard: letters/numbers answer, arrows navigate", async () => {
    const user = userEvent.setup();
    render(<Quiz />);
    await heading(0);

    await user.keyboard("b");
    await heading(1);
    await user.keyboard("3");
    await heading(2);

    await user.keyboard("{ArrowLeft}");
    await heading(1);
    const pressed = screen.getAllByRole("button", { pressed: true });
    expect(pressed).toHaveLength(1);
    expect(pressed[0]).toHaveTextContent(questions[1].options[2].label);

    await user.keyboard("{ArrowRight}");
    await heading(2);
    await user.keyboard("{ArrowRight}"); // unanswered → stays
    await heading(2);
  });

  it("keeps later answers when an earlier one is changed", async () => {
    const user = userEvent.setup();
    render(<Quiz />);
    await heading(0);
    await user.keyboard("a");
    await heading(1);
    await user.keyboard("a");
    await heading(2);

    await user.click(screen.getByRole("button", { name: /Pertanyaan 1, sudah dijawab/ }));
    await heading(0);
    await user.keyboard("c");
    await heading(1);
    expect(screen.getByRole("button", { pressed: true })).toHaveTextContent(questions[1].options[0].label);
  });

  it("disables progress segments for questions not reached yet", async () => {
    render(<Quiz />);
    await heading(0);
    expect(screen.getByRole("button", { name: "Pertanyaan 3" })).toBeDisabled();
  });
});

describe("Quiz – form and result", () => {
  it("validates the form, suggests email fixes and shows the result", async () => {
    const user = userEvent.setup();
    render(<Quiz />);
    await answerAll(user, 0);
    expect(events()).toEqual(["StartQuiz", "CompleteQuiz"]);

    const nameInput = screen.getByLabelText("Nama");
    await waitFor(() => expect(nameInput).toHaveFocus());

    await user.click(screen.getByRole("button", { name: /Lihat hasil/ }));
    expect(screen.getByText("Isi nama minimal 2 huruf.")).toBeInTheDocument();
    expect(screen.getByText("Email belum diisi.")).toBeInTheDocument();
    expect(nameInput).toHaveFocus();
    expect(events()).not.toContain("Lead");

    await user.type(nameInput, "Budi");
    expect(screen.queryByText("Isi nama minimal 2 huruf.")).not.toBeInTheDocument();

    const emailInput = screen.getByLabelText("Email");
    await user.type(emailInput, "budi@gmial.com");
    await user.click(screen.getByRole("button", { name: "budi@gmail.com" }));
    expect(emailInput).toHaveValue("budi@gmail.com");

    await user.click(screen.getByRole("button", { name: /Lihat hasil/ }));
    expect(await screen.findByRole("heading", { level: 1, name: "Visual" })).toBeInTheDocument();
    expect(screen.getByText(/HASIL · BUDI/)).toBeInTheDocument();
    expect(track).toHaveBeenLastCalledWith("Lead", { content_name: "hasil_kuis", result_style: "visual" });
    expect(screen.getByText("8/8")).toBeInTheDocument();
  });

  it("tracks tips checklist progress", async () => {
    const user = userEvent.setup();
    render(<Quiz />);
    await answerAll(user, 1);
    await user.type(screen.getByLabelText("Nama"), "Sari");
    await user.type(screen.getByLabelText("Email"), "sari@mail.com");
    await user.click(screen.getByRole("button", { name: /Lihat hasil/ }));
    await screen.findByRole("heading", { level: 1, name: "Auditori" });

    expect(screen.getByText("0/3 dicoba")).toBeInTheDocument();
    const boxes = screen.getAllByRole("checkbox");
    await user.click(boxes[0]);
    await user.click(boxes[2]);
    expect(screen.getByText("2/3 dicoba")).toBeInTheDocument();
    await user.click(boxes[0]);
    expect(screen.getByText("1/3 dicoba")).toBeInTheDocument();
  });

  it("‘Ubah jawaban’ returns to the last question", async () => {
    const user = userEvent.setup();
    render(<Quiz />);
    await answerAll(user, 2);
    await user.click(screen.getByRole("button", { name: /Ubah jawaban/ }));
    await heading(questions.length - 1);
  });

  it("restart clears everything", async () => {
    const user = userEvent.setup();
    render(<Quiz />);
    await answerAll(user, 2);
    await user.type(screen.getByLabelText("Nama"), "Ari");
    await user.type(screen.getByLabelText("Email"), "ari@mail.com");
    await user.click(screen.getByRole("button", { name: /Lihat hasil/ }));
    await screen.findByRole("heading", { level: 1, name: "Kinestetik" });
    expect(sessionStorage.getItem("belajarpas_progress")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Ulangi kuis" }));
    await heading(0);
    expect(screen.queryByRole("button", { pressed: true })).not.toBeInTheDocument();
  });

  it("shares via clipboard when Web Share is unavailable", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    render(<Quiz />);
    await answerAll(user, 0);
    await user.type(screen.getByLabelText("Nama"), "Budi");
    await user.type(screen.getByLabelText("Email"), "budi@mail.com");
    await user.click(screen.getByRole("button", { name: /Lihat hasil/ }));
    await screen.findByRole("heading", { level: 1, name: "Visual" });

    await user.click(screen.getByRole("button", { name: "Bagikan hasil" }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Gaya belajarku Visual (8/8)"));
    expect(await screen.findByRole("button", { name: "Tersalin ke clipboard" })).toBeInTheDocument();
  });
});

describe("Quiz – persistence and deep link", () => {
  it("saves progress and restores it after a remount (page refresh)", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Quiz />);
    await heading(0);
    await user.keyboard("a");
    await heading(1);
    await user.keyboard("b");
    await heading(2);
    unmount();

    render(<Quiz />);
    await heading(2);
    expect(JSON.parse(sessionStorage.getItem("belajarpas_progress")!)).toMatchObject({
      answers: ["visual", "auditori"],
      index: 2,
    });
  });

  it("?a1= from the landing page pre-answers Q1 (also under React Strict Mode)", async () => {
    window.history.replaceState(null, "", "/kuis?a1=auditori&utm_source=ig");
    render(
      <StrictMode>
        <Quiz />
      </StrictMode>,
    );
    await heading(1);
    expect(window.location.search).toBe("?utm_source=ig");
    expect(events()).toEqual(["StartQuiz"]);

    const user = userEvent.setup();
    await user.keyboard("{ArrowLeft}");
    await heading(0);
    expect(screen.getByRole("button", { pressed: true })).toHaveTextContent(questions[0].options[1].label);
  });

  it("works under Strict Mode without double-tracking", async () => {
    const user = userEvent.setup();
    render(
      <StrictMode>
        <Quiz />
      </StrictMode>,
    );
    await heading(0);
    await act(async () => {
      await user.keyboard("a");
    });
    await heading(1);
    expect(events()).toEqual(["StartQuiz"]);
  });
});
