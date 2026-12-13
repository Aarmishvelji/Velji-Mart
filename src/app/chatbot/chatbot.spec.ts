import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChatbotComponent } from './chatbot';

describe('ChatbotComponent nutrition answers', () => {
  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  it('answers a food nutrition question with per-100 g facts and safe guidance', async () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      imports: [ChatbotComponent],
      providers: [provideRouter([])],
    });

    const component = TestBed.createComponent(ChatbotComponent).componentInstance;
    component.sendMessage('What nutrients are in guava?');
    await vi.advanceTimersByTimeAsync(400);

    const answer = component.messages().at(-1)?.text ?? '';
    expect(answer).toContain('per 100 g');
    expect(answer).toContain('Vitamin C');
    expect(answer).toContain('not medical advice');
  });

  it('explains a nutrient category and avoids diagnosis claims', async () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      imports: [ChatbotComponent],
      providers: [provideRouter([])],
    });

    const component = TestBed.createComponent(ChatbotComponent).componentInstance;
    component.sendMessage('What are natural food sources of vitamin D?');
    await vi.advanceTimersByTimeAsync(400);

    const answer = component.messages().at(-1)?.text ?? '';
    expect(answer).toContain('Vitamin D');
    expect(answer).toContain('qualified health professional');
  });

  it('cancels pending replies when the chat is cleared', async () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      imports: [ChatbotComponent],
      providers: [provideRouter([])],
    });

    const component = TestBed.createComponent(ChatbotComponent).componentInstance;
    component.sendMessage('What nutrients are in guava?');
    component.sendMessage('Natural food sources of vitamin D');

    component.clearChat();
    await vi.advanceTimersByTimeAsync(400);

    expect(component.messages()).toHaveLength(1);
    expect(component.messages()[0].sender).toBe('bot');
    expect(component.isTyping()).toBe(false);
  });
});
