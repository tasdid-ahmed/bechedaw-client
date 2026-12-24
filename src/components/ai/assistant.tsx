"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Bot, RotateCcw, SendHorizontal, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { AssistantAnswer } from "@/components/ai/assistant-answer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import type { ApiOne, AssistantReply } from "@/types";

type Message = { role: "user"; text: string } | { role: "assistant"; answer: AssistantReply };

const MAX_LENGTH = 500;
/** Enough to follow the conversation, and what the server accepts. */
const MESSAGES_SENT = 9;

const STARTERS = ["A used phone under 30,000 BDT in Dhaka", "Something for a small bedroom", "How do I pay, and is it safe?", "How do I start selling?"];
const LISTING_STARTERS = ["Explain this listing to me", "Show me similar items", "What does this condition mean?", "How do I buy this?"];

const toRequest = (message: Message) =>
  message.role === "user"
    ? message
    : { role: "assistant", text: message.answer.reply, listingIds: message.answer.listings.map(({ id }) => id) };

/** Bechedaw Assistant: a chat window that stays open while the visitor moves around the site. */
export function Assistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const question = useRef<HTMLParagraphElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  const listingId = /^\/listings\/([a-f\d]{24})$/i.exec(pathname)?.[1];

  useEffect(() => () => request.current?.abort(), []);

  // Brings the last question to the top, so its answer can be read from the start.
  useEffect(() => {
    if (open && question.current) scroller.current?.scrollTo({ top: question.current.offsetTop - 16 });
  }, [open, messages, isWaiting, error]);

  async function ask(conversation: Message[]) {
    const controller = new AbortController();
    request.current = controller;
    setMessages(conversation);
    setError(null);
    setIsWaiting(true);
    try {
      const { data } = await apiFetch<ApiOne<AssistantReply>>("/ai/chat", {
        method: "POST",
        auth: false,
        signal: controller.signal,
        body: JSON.stringify({ messages: conversation.slice(-MESSAGES_SENT).map(toRequest), listingId }),
      });
      if (!controller.signal.aborted) setMessages([...conversation, { role: "assistant", answer: data }]);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Something went wrong");
    }
    if (!controller.signal.aborted) setIsWaiting(false);
  }

  function send(text: string) {
    if (!text.trim() || isWaiting) return;
    setDraft("");
    void ask([...messages, { role: "user", text: text.trim() }]);
  }

  function startOver() {
    request.current?.abort();
    setMessages([]);
    setError(null);
    setIsWaiting(false);
    input.current?.focus();
  }

  // On a phone the window covers the page, so it makes way for the page that was opened.
  const closeOnPhone = () => {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  };

  // Nothing may distract from paying.
  if (/^\/(checkout|payment)\//.test(pathname)) return null;

  const lastQuestion = messages.findLastIndex(({ role }) => role === "user");

  return (
    <Dialog.Root open={open} onOpenChange={setOpen} modal={false}>
      {/* Only colors may animate: while "visible" is still animating in, the button cannot take the focus back. */}
      <Dialog.Trigger asChild>
        <Button className="fixed right-4 bottom-4 z-30 h-12 gap-2 rounded-full border-white/15 px-4 text-sm shadow-lg shadow-primary/25 transition-colors hover:bg-[#1b2a42] sm:right-6 sm:bottom-6 data-[state=open]:invisible">
          <Bot className="size-5 text-accent" />
          <span>
            Ask<span className="max-sm:sr-only"> the assistant</span>
          </span>
        </Button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          // The page behind stays usable, so a click there must not close the window.
          onInteractOutside={(event) => event.preventDefault()}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            // On a touch screen this would open the keyboard over the suggestions.
            if (window.matchMedia("(pointer: fine)").matches) input.current?.focus();
          }}
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-background outline-none print:hidden sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(42rem,calc(100dvh-7rem))] sm:w-[25rem] sm:rounded-2xl sm:border sm:shadow-2xl sm:shadow-primary/25 data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-4 motion-reduce:animate-none"
        >
          <header className="flex items-center gap-3 bg-primary py-3 pr-3 pl-4 text-primary-foreground">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Bot className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate font-heading text-base font-semibold">Bechedaw Assistant</Dialog.Title>
              <p className="truncate text-xs text-white/70">Only shows items for sale here</p>
            </div>
            {messages.length > 0 ? (
              <Button variant="ghost" size="icon-lg" onClick={startOver} aria-label="Start a new chat" title="Start a new chat" className="hover:bg-white/10 hover:text-white">
                <RotateCcw />
              </Button>
            ) : null}
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon-lg" aria-label="Close the assistant" className="hover:bg-white/10 hover:text-white">
                <X className="size-5" />
              </Button>
            </Dialog.Close>
          </header>

          <div ref={scroller} className="relative flex-1 space-y-5 overflow-y-auto overscroll-contain p-4" role="log" aria-label="Conversation">
            {messages.length === 0 ? (
              <div className="flex min-h-full flex-col justify-end gap-5">
                <div>
                  <p className="font-heading text-2xl leading-tight font-bold">
                    {listingId ? "Questions about this item?" : "What are you looking for?"}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Say what you need, your budget and your area. You can write in English or Bangla.
                  </p>
                </div>
                <ul className="space-y-2">
                  {(listingId ? LISTING_STARTERS : STARTERS).map((text) => (
                    <li key={text}>
                      <button
                        type="button"
                        onClick={() => send(text)}
                        className="w-full rounded-xl bg-secondary px-4 py-2.5 text-left text-sm font-medium outline-none transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        {text}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              messages.map((message, index) =>
                message.role === "user" ? (
                  <p
                    key={index}
                    ref={index === lastQuestion ? question : undefined}
                    className="ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-primary px-3.5 py-2 text-sm break-words whitespace-pre-line text-primary-foreground"
                  >
                    {message.text}
                  </p>
                ) : (
                  <AssistantAnswer key={index} answer={message.answer} onOpen={closeOnPhone} />
                ),
              )
            )}

            {isWaiting ? (
              <p role="status" className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <span aria-hidden="true" className="flex gap-1">
                  {[0, 150, 300].map((delay) => (
                    <span key={delay} style={{ animationDelay: `${delay}ms` }} className="size-1.5 rounded-full bg-ring motion-safe:animate-bounce" />
                  ))}
                </span>
                Checking what is on the site
              </p>
            ) : null}

            {error ? (
              <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm">
                <p>{error}</p>
                <Button size="lg" onClick={() => void ask(messages)} className="mt-2.5">
                  Try again
                </Button>
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(draft);
            }}
            className="border-t bg-card p-3"
          >
            <div className="flex items-end gap-2">
              <Textarea
                ref={input}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  // While a Bangla keyboard is still composing, Enter only confirms the word.
                  if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
                  event.preventDefault();
                  send(draft);
                }}
                maxLength={MAX_LENGTH}
                rows={1}
                placeholder="Ask about an item or how it works"
                aria-label="Your message"
                className="max-h-32 min-h-11 resize-none bg-background text-base sm:text-sm"
              />
              <Button type="submit" size="icon" disabled={!draft.trim() || isWaiting} aria-label="Send" className="size-11">
                <SendHorizontal className="size-5" />
              </Button>
            </div>
            <p className="mt-2 flex justify-between gap-3 text-xs text-muted-foreground">
              <span>AI can make mistakes. Check the listing before you buy.</span>
              {draft.length > MAX_LENGTH - 100 ? (
                <span className="tabular-nums">
                  {draft.length}/{MAX_LENGTH}
                </span>
              ) : null}
            </p>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
