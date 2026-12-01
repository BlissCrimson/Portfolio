import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Footer } from '../../../layout/footer/footer';
import { Arrow } from '../../../shared/components/arrow/arrow';
import { Translation } from '../../../shared/services/translation';

type FieldName = 'name' | 'email' | 'message' | 'privacy';
type SendState = 'idle' | 'sending' | 'success' | 'error';
type FormValues = { name: string; email: string; message: string; privacy: boolean };

// No leading, trailing or double dots, no hyphen at the edge of a domain label, TLD of 2+ letters
const emailPattern = /^[\w%+'-]+(\.[\w%+'-]+)*@([a-z\d]([a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i;
const statusDuration = 6000;
const emptyValues: FormValues = { name: '', email: '', message: '', privacy: false };

@Component({
  imports: [Arrow, Footer, RouterLink],
  selector: 'app-contact',
  styleUrl: './contact.scss',
  templateUrl: './contact.html',
})
export class Contact {
  // Relative to the site root; the PHP script must be deployed there
  private readonly endpoint = 'contact_form_mail.php';

  protected readonly translation = inject(Translation);
  protected readonly state = signal<SendState>('idle');
  private statusTimer?: ReturnType<typeof setTimeout>;

  private readonly values = signal<FormValues>(emptyValues);
  // Errors only show up for fields the user has already left
  private readonly touched = signal<ReadonlySet<string>>(new Set());

  protected readonly invalid = computed<Record<FieldName, boolean>>(() => {
    const { name, email, message, privacy } = this.values();
    return { name: !name, email: !emailPattern.test(email), message: !message, privacy: !privacy };
  });
  protected readonly valid = computed(() => !Object.values(this.invalid()).includes(true));

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.statusTimer));
  }

  protected showError(field: FieldName): boolean {
    return this.touched().has(field) && this.invalid()[field];
  }

  protected showValid(field: FieldName): boolean {
    return this.touched().has(field) && !this.invalid()[field];
  }

  protected onInput(event: Event): void {
    this.values.set(this.readValues(event.currentTarget as HTMLFormElement));

    // No validation while typing: the field is checked again once it is left
    const field = (event.target as HTMLInputElement).name;
    this.touched.update((current) => {
      const next = new Set(current);
      next.delete(field);
      return next;
    });
  }

  protected onBlur(event: Event): void {
    const field = (event.target as HTMLInputElement).name;
    if (field) this.touched.update((current) => new Set(current).add(field));
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.state() === 'sending') return;

    const form = event.target as HTMLFormElement;
    this.values.set(this.readValues(form));
    if (!this.valid()) {
      this.touched.set(new Set(['name', 'email', 'message', 'privacy']));
      return;
    }

    const { name, email, message } = this.values();
    clearTimeout(this.statusTimer);
    this.state.set('sending');
    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const result = (await response.json()) as { success?: boolean };
      if (!response.ok || !result.success) throw new Error('Mail delivery failed');
      this.showResult('success');
      form.reset();
      this.values.set(emptyValues);
      this.touched.set(new Set());
    } catch {
      this.showResult('error');
    }
  }

  // The status message disappears again after a short while
  private showResult(result: 'success' | 'error'): void {
    this.state.set(result);
    this.statusTimer = setTimeout(() => this.state.set('idle'), statusDuration);
  }

  private readValues(form: HTMLFormElement): FormValues {
    const data = new FormData(form);
    return {
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      message: String(data.get('message') ?? '').trim(),
      privacy: data.get('privacy') !== null,
    };
  }
}
