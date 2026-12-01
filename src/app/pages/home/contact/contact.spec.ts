import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Contact } from './contact';

describe('Contact', () => {
  let component: Contact;
  let fixture: ComponentFixture<Contact>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Contact);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const query = <T extends HTMLElement>(selector: string) =>
    (fixture.nativeElement as HTMLElement).querySelector<T>(selector)!;
  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';
  const status = () => query('.contact__status').textContent!.trim();

  const fill = (selector: string, value: string) => {
    const field = query<HTMLInputElement>(selector);
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    fixture.detectChanges();
  };

  const fillAll = (consent: boolean) => {
    fill('#contact-name', 'Test');
    fill('#contact-email', 'test@example.com');
    fill('#contact-message', 'Hello');
    if (consent) query('#contact-privacy').click();
    fixture.detectChanges();
  };

  const submit = async () => {
    query('.contact__submit').click();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
  };

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each(['max@example.com', 'first.last+tag@mail.example.co.uk', "o'neil@my-domain.de"])(
    'accepts the address %s',
    (address) => {
      fill('#contact-email', address);
      expect(query('#contact-email').getAttribute('aria-invalid')).toBe('false');
    },
  );

  it.each([
    'max',
    'max@example',
    'a@b.c',
    'a..b@example.com',
    '.a@example.com',
    'a.@example.com',
    'a@-example.com',
    'a@example-.com',
    'a@example..com',
    'a,b@example.com',
    'a@example.123',
  ])('rejects the address %s', (address) => {
    fill('#contact-email', address);
    expect(query('#contact-email').getAttribute('aria-invalid')).toBe('true');
  });

  it('shows the privacy message on submit without consent and sends nothing', async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    fillAll(false);
    expect(query('.contact__submit').getAttribute('aria-disabled')).toBe('true');
    await submit();

    expect(text()).toContain('Bitte stimme der Datenverarbeitung zu.');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [true, 'Danke! Deine Nachricht wurde gesendet.'],
    [false, 'Das Senden hat nicht geklappt.'],
  ])('hides the status message after a while (success: %s)', async (success, message) => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ success }))));

    fillAll(true);
    await submit();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(status()).toContain(message);
    });

    await vi.advanceTimersByTimeAsync(6000);
    fixture.detectChanges();
    expect(status()).toBe('');
  });
});
