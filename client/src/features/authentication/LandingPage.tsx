import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Star,
  ShieldCheck,
  BarChart3,
  Search,
  SlidersHorizontal,
  ArrowRight,
} from 'lucide-react';
import { RateNestLogo } from '../../components/branding/RateNestLogo.tsx';
import { Button } from '../../components/common/Button.tsx';
import { useAuth, getRoleHomePath } from './AuthContext.tsx';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#17202A] flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-20 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg">
            <RateNestLogo />
          </Link>

          <nav className="flex items-center gap-2 sm:gap-5" aria-label="Primary">
            <a
              href="#top"
              className="hidden sm:inline text-sm font-medium text-[#64748B] hover:text-[#17202A] transition-colors"
            >
              Home
            </a>
            <a
              href="#how-it-works"
              className="hidden sm:inline text-sm font-medium text-[#64748B] hover:text-[#17202A] transition-colors"
            >
              How It Works
            </a>

            {user ? (
              <Link to={getRoleHomePath(user.role)}>
                <Button size="sm">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#17202A] hover:bg-[#F1F5F9] transition-colors"
                >
                  Sign In
                </Link>
                <Link to="/register">
                  <Button size="sm">Create Account</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0F766E]/20 bg-[#E8F5F2] px-3 py-1 text-xs font-semibold text-[#0F766E]">
                <Star className="h-3.5 w-3.5 fill-[#0F766E]" />
                Trusted Community Store Ratings
              </div>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#17202A] sm:text-5xl leading-[1.12]">
                Find better stores. Share honest ratings.
              </h1>
              <p className="mt-5 max-w-xl text-base sm:text-lg text-[#64748B] leading-relaxed">
                Discover registered stores, rate your experience, and help others make more
                informed choices.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                {user ? (
                  <Link to={getRoleHomePath(user.role)}>
                    <Button size="lg" leftIcon={<ArrowRight className="h-4 w-4" />}>
                      Open Your Workspace
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/register">
                      <Button size="lg">Create Your Account</Button>
                    </Link>
                    <Link to="/login">
                      <Button variant="secondary" size="lg">
                        Sign In
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Clean product preview card */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8F5F2] text-[#0F766E]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#17202A]">Greenleaf Neighbourhood Market</p>
                    <p className="text-xs text-[#64748B]">245 Oakridge Avenue, Suite 12</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#E8F5F2] px-2.5 py-1 text-xs font-semibold text-[#0F766E]">
                  4.8 / 5
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#64748B]">Overall Store Rating</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#64748B]">Your Submitted Rating</span>
                  <span className="font-medium text-[#0F766E]">5 Stars (Editable anytime)</span>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-3.5 text-xs text-[#64748B]">
                  One verified rating per user per store ensures transparent, spam-free averages.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-t border-[#E5E7EB] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#17202A] sm:text-3xl">
                How It Works
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#64748B]">
                Three straightforward steps from discovering a store to sharing your rating.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Discover Stores',
                  description:
                    'Browse registered stores and search quickly by store name or street address.',
                },
                {
                  step: '02',
                  title: 'Share Your Rating',
                  description:
                    'Submit a clear 1 to 5 star rating for any store and update it whenever your experience changes.',
                },
                {
                  step: '03',
                  title: 'Help Others Choose',
                  description:
                    'Every submission updates the store’s overall average so shoppers and store owners see honest feedback.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-6"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F766E] text-xs font-bold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-[#17202A]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#17202A] sm:text-3xl">
              Built for Every Role on the Platform
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#64748B]">
              Dedicated workflows for shoppers, store owners, and system administrators.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: <Search className="h-5 w-5" />,
                title: 'Easy Store Discovery',
                description: 'Search registered stores by name or address with instant server-backed results.',
              },
              {
                icon: <Star className="h-5 w-5" />,
                title: 'Transparent Average Ratings',
                description: 'Real-time PostgreSQL aggregations keep every store average accurate.',
              },
              {
                icon: <SlidersHorizontal className="h-5 w-5" />,
                title: 'Personal Rating Management',
                description: 'Submit one rating per store and modify your score anytime without duplicates.',
              },
              {
                icon: <BarChart3 className="h-5 w-5" />,
                title: 'Store-Owner Rating Insights',
                description: 'Store owners see their overall rating and the customers who rated their store.',
              },
              {
                icon: <ShieldCheck className="h-5 w-5" />,
                title: 'Secure Role-Based Access',
                description: 'Session-backed authentication and strict backend role isolation protect every route.',
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5F2] text-[#0F766E]">
                  {feature.icon}
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#17202A]">{feature.title}</h3>
                <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <RateNestLogo size="sm" />
            <p className="mt-1.5 text-xs text-[#64748B]">
              Find better stores. Share honest ratings.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-sm text-[#64748B]">
            <Link to="/login" className="hover:text-[#17202A]">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-[#17202A]">
              Create Account
            </Link>
            <span className="text-xs">&copy; {currentYear} RateNest. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
