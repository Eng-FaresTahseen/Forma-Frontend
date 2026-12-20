import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { RuntimeConfigService } from '../../../core/services/runtime-config.service';
import { PhoneMockupComponent } from '../../../shared/components/phone-mockup/phone-mockup.component';

type FeatureIconKey =
  | 'shafeq'
  | 'workout'
  | 'nutrition'
  | 'camera'
  | 'progress'
  | 'community';

interface Feature {
  title: string;
  description: string;
  iconKey: FeatureIconKey;
}

interface ShowcaseSlide {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  screenshot: string | null; // public/assets/app-screenshots/<file>, null = fallback
  isShafeq?: boolean;
}

interface Step {
  title: string;
  description: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

const FEATURES: Feature[] = [
  {
    iconKey: 'shafeq',
    title: 'Shafeq, your AI fitness coach',
    description:
      'Ask about workouts, meals, or your goals and get guidance right inside the app, built around your own data.',
  },
  {
    iconKey: 'workout',
    title: 'Personalized workout plans',
    description:
      'A weekly plan built around your schedule, with a clear session to open whenever you are ready to train.',
  },
  {
    iconKey: 'nutrition',
    title: 'Nutrition tracking',
    description:
      'Log meals in a few taps and keep calories and macros together without slowing down your day.',
  },
  {
    iconKey: 'camera',
    title: 'Food analysis',
    description:
      'Describe a meal or snap a photo and let AI estimate its nutrition for you.',
  },
  {
    iconKey: 'progress',
    title: 'Progress tracking',
    description:
      'Check in on weight, workouts, nutrition, and water. Clear insights help you spot patterns over time.',
  },
  {
    iconKey: 'community',
    title: 'Fitness community',
    description:
      'Leaderboards and challenges with your gym crew keep momentum going past day one.',
  },
];

const SHOWCASE: ShowcaseSlide[] = [
  {
    index: '01',
    eyebrow: 'Nutrition',
    title: 'Make meal tracking feel easy',
    description:
      'Add a meal in a few taps, or let AI estimate its nutrition. Keep calories and macros together without slowing down your day.',
    screenshot: 'assets/app-screenshots/add-food.png',
  },
  {
    index: '02',
    eyebrow: 'Workouts',
    title: 'A plan for your next session',
    description:
      "Follow a weekly workout plan, see what is coming up, and open the day's session when you are ready to train.",
    screenshot: 'assets/app-screenshots/workouts.jpeg',
  },
  {
    index: '03',
    eyebrow: 'Shafeq, your AI coach',
    title: 'Get guidance when you need it',
    description:
      'Ask Shafeq about workouts, meals, or your goals and get helpful guidance right inside the app.',
    screenshot: 'assets/app-screenshots/shafeq.png',
    isShafeq: true,
  },
  {
    index: '04',
    eyebrow: 'Progress',
    title: 'Notice the progress you are making',
    description:
      'Check in on your weight, workouts, nutrition, and water. Clear insights help you spot patterns over time.',
    screenshot: 'assets/app-screenshots/progress.jpeg',
  },
  {
    index: '05',
    eyebrow: 'All in one place',
    title: 'Your fitness essentials, together',
    description:
      'Find your profile, nutrition, community challenges, plans, and help in one simple place.',
    screenshot: 'assets/app-screenshots/more.jpeg',
  },
];

const STEPS: Step[] = [
  {
    title: 'Create your account',
    description: 'Sign up and tell Forma a bit about your goals and schedule.',
  },
  {
    title: 'Get your plan',
    description:
      'Receive a personalized workout and nutrition plan built around what you told us.',
  },
  {
    title: 'Train and log as you go',
    description:
      "Open today's session, log meals, and ask Shafeq whenever you need guidance.",
  },
  {
    title: 'Track what changes',
    description:
      'Watch your progress over weeks, not single days, with clear trends you can act on.',
  },
];

// Static FAQ content for the public, unauthenticated landing page.
// GET /api/admin/faq requires authentication and must never be called here.
const PUBLIC_FAQS: FaqItem[] = [
  {
    question: 'Is Forma free to use?',
    answer:
      'Forma has a free plan to get started, with optional paid plans for extended AI coaching and food-analysis usage.',
  },
  {
    question: 'What is Shafeq?',
    answer:
      'Shafeq is the AI coach built into Forma. Ask it about your workouts, meals, or goals and it responds with guidance based on your own data.',
  },
  {
    question: 'Which platforms does Forma support?',
    answer: 'Forma is currently available as an Android app, built with Flutter.',
  },
  {
    question: 'Is my data private?',
    answer:
      'Your workout, nutrition, and progress data is tied to your account and is not shared publicly.',
  },
  {
    question: 'How do I get help if something goes wrong?',
    answer:
      'You can reach support from inside the app, where our team can see your account and ticket history.',
  },
];

@Component({
  selector: 'forma-home',
  standalone: true,
  imports: [PhoneMockupComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('shafeqVideo') private shafeqVideoRef?: ElementRef<HTMLVideoElement>;
  private readonly config = inject(RuntimeConfigService);
  private readonly el = inject(ElementRef<HTMLElement>);
  private observer: IntersectionObserver | null = null;
  private videoObserver: IntersectionObserver | null = null;
  private videoInView = false;
  private userMuted = false;

  protected readonly androidUrl = this.config.androidDownloadUrl;
  protected readonly features = FEATURES;
  protected readonly showcase = SHOWCASE;
  protected readonly steps = STEPS;
  protected readonly faqs = PUBLIC_FAQS;
  protected readonly marqueeItems = [
    'Personalized Workouts',
    'Shafeq AI Coach',
    'AI Food Analysis',
    'Macro & Calorie Tracking',
    'Progress Insights',
    'Community Challenges',
  ];
  protected readonly scrollProgress = signal(0);
  protected readonly heroX = signal(50);
  protected readonly heroY = signal(35);
  protected readonly tiltX = signal(0);
  protected readonly tiltY = signal(0);
  protected readonly isMuted = signal(false);
  protected readonly videoEnded = signal(false);

  @HostListener('window:scroll')
  protected onWindowScroll(): void {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    if (max <= 0) {
      this.scrollProgress.set(0);
      return;
    }
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    this.scrollProgress.set(pct);
  }

  protected onHeroMove(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const rx = (event.clientX - rect.left) / rect.width;
    const ry = (event.clientY - rect.top) / rect.height;
    this.heroX.set(Math.round(rx * 100));
    this.heroY.set(Math.round(ry * 100));
    this.tiltX.set((rx - 0.5) * 18);
    this.tiltY.set((ry - 0.5) * 14);
  }

  protected onHeroLeave(): void {
    this.heroX.set(70);
    this.heroY.set(30);
    this.tiltX.set(0);
    this.tiltY.set(0);
  }

  protected onCardMove(event: MouseEvent): void {
    const card = event.currentTarget as HTMLElement | null;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }

  protected toggleVideoSound(event?: Event): void {
    event?.stopPropagation();
    const video = this.shafeqVideoRef?.nativeElement;
    if (!video) return;

    const nextMuted = !this.isMuted();
    this.userMuted = nextMuted;
    this.isMuted.set(nextMuted);
    video.muted = nextMuted;
    if (!nextMuted && this.videoInView && !this.videoEnded()) {
      video.play().catch(() => {});
    }
  }

  protected onVideoEnded(): void {
    this.videoEnded.set(true);
  }

  protected replayVideo(event?: Event): void {
    event?.stopPropagation();
    const video = this.shafeqVideoRef?.nativeElement;
    if (!video) return;

    this.videoEnded.set(false);
    video.currentTime = 0;
    video.muted = this.userMuted;
    this.isMuted.set(this.userMuted);
    video.play().catch(() => {});
  }

  private playWhenVisible(video: HTMLVideoElement): void {
    if (this.videoEnded()) return;

    if (this.userMuted) {
      video.muted = true;
      this.isMuted.set(true);
      video.play().catch(() => {});
      return;
    }

    // Try unmuted autoplay first; if the browser blocks unmuted autoplay before
    // a user gesture, fall back seamlessly to muted playback so the video is visible
    // and unlock audio automatically on the user's first click/tap.
    video.muted = false;
    video
      .play()
      .then(() => {
        this.isMuted.set(false);
      })
      .catch(() => {
        video.muted = true;
        this.isMuted.set(true);
        video.play().catch(() => {});
      });
  }

  ngAfterViewInit(): void {
    const video = this.shafeqVideoRef?.nativeElement ?? null;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const targets = Array.from(
      this.el.nativeElement.querySelectorAll('[data-reveal]')
    ) as HTMLElement[];

    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((node) => node.classList.add('is-visible'));
      if (video && !reduced) {
        this.videoInView = true;
        this.playWhenVisible(video);
      }
      return;
    }

    if (video && !reduced) {
      this.videoObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            this.videoInView = entry.isIntersecting;
            if (entry.isIntersecting) {
              this.playWhenVisible(video);
            } else {
              video.muted = true;
              this.isMuted.set(true);
              video.pause();
            }
          }
        },
        { threshold: 0.35 }
      );
      this.videoObserver.observe(video);
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            this.observer?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -48px 0px' }
    );

    targets.forEach((node) => this.observer?.observe(node));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.videoObserver?.disconnect();
    this.videoObserver = null;
  }
}
