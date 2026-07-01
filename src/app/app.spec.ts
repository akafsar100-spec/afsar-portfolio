import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import emailjs from '@emailjs/browser';

vi.mock('@emailjs/browser', () => {
  return {
    default: {
      send: vi.fn(() => Promise.resolve({ status: 200, text: 'OK' }))
    }
  };
});

describe('App', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render name', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.hero-name')?.textContent).toContain('AFSAR');
  });

  it('should fail validation and set error status if fields are empty', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.formName.set('');
    app.formEmail.set('');
    app.formSubject.set('');
    app.formMessage.set('');

    app.handleSubmit();

    expect(app.formStatus()).toBe('error');
    expect(emailjs.send).not.toHaveBeenCalled();
  });

  it('should fail validation if email format is invalid', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.formName.set('John Doe');
    app.formEmail.set('john-invalid-email');
    app.formSubject.set('Test Subject');
    app.formMessage.set('This is a valid test message with enough length.');

    app.handleSubmit();

    expect(app.formStatus()).toBe('error');
    expect(emailjs.send).not.toHaveBeenCalled();
  });

  it('should fail validation if message length is too short', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.formName.set('John Doe');
    app.formEmail.set('john@example.com');
    app.formSubject.set('Test Subject');
    app.formMessage.set('Short');

    app.handleSubmit();

    expect(app.formStatus()).toBe('error');
    expect(emailjs.send).not.toHaveBeenCalled();
  });

  it('should send email successfully when all fields are valid', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    vi.mocked(emailjs.send).mockResolvedValueOnce({ status: 200, text: 'OK' });

    app.formName.set('John Doe');
    app.formEmail.set('john@example.com');
    app.formSubject.set('Test Subject');
    app.formMessage.set('This is a valid test message with enough length.');

    app.handleSubmit();

    expect(app.formStatus()).toBe('submitting');
    expect(emailjs.send).toHaveBeenCalledWith(
      'service_2x2amcr',
      'template_n3tin54',
      {
        name: 'John Doe',
        email: 'john@example.com',
        subject: 'Test Subject',
        message: 'This is a valid test message with enough length.',
        from_name: 'John Doe',
        from_email: 'john@example.com',
        to_email: 'akafsar100@gmail.com'
      },
      {
        publicKey: 'F2nunKimnXhyEsq2y'
      }
    );

    // Wait for EmailJS response promise to resolve
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(app.formStatus()).toBe('success');
    expect(app.formName()).toBe('');
    expect(app.formEmail()).toBe('');
    expect(app.formSubject()).toBe('');
    expect(app.formMessage()).toBe('');
  });

  it('should handle EmailJS error when submission fails', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    vi.mocked(emailjs.send).mockRejectedValueOnce(new Error('SMTP Error'));

    app.formName.set('John Doe');
    app.formEmail.set('john@example.com');
    app.formSubject.set('Test Subject');
    app.formMessage.set('This is a valid test message with enough length.');

    app.handleSubmit();

    expect(app.formStatus()).toBe('submitting');

    // Wait for EmailJS response promise to reject
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(app.formStatus()).toBe('error');
    // Fields should NOT be cleared
    expect(app.formName()).toBe('John Doe');
    expect(app.formEmail()).toBe('john@example.com');
    expect(app.formSubject()).toBe('Test Subject');
    expect(app.formMessage()).toBe('This is a valid test message with enough length.');
  });
});

