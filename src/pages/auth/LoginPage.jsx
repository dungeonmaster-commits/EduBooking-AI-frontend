import { useForm }           from 'react-hook-form';
import { zodResolver }       from '@hookform/resolvers/zod';
import { z }                 from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { motion }            from 'framer-motion';
import { Mail, Lock, GraduationCap, ArrowRight, Sparkles } from 'lucide-react';
import { useMutation }       from '@tanstack/react-query';
import toast                 from 'react-hot-toast';
import Button                from '../../components/ui/Button';
import Input                 from '../../components/ui/Input';
import { authApi }           from '../../api';
import { useAuthStore }      from '../../store/auth.store';

// ── Validation schema ─────────────────────────────────────────────────────────
const loginSchema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// ── Floating background orbs ──────────────────────────────────────────────────
const Orb = ({ className, delay = 0 }) => (
  <motion.div
    animate={{
      y:       [0, -20, 0],
      opacity: [0.3, 0.6, 0.3],
      scale:   [1, 1.1, 1],
    }}
    transition={{
      duration: 6,
      delay,
      repeat:   Infinity,
      ease:     'easeInOut',
    }}
    className={className}
  />
);

export default function LoginPage() {
  const navigate   = useNavigate();
  const { setAuth } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const loginMutation = useMutation({
    mutationFn: (data) => authApi.login(data),
    onSuccess:  (response) => {
      const { user, tokens } = response.data;
      setAuth(user, tokens.accessToken, tokens.refreshToken);
      toast.success(`Welcome back, ${user.profile?.firstName || 'there'}! 👋`);
      navigate('/dashboard');
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Login failed');
    },
  });

  const onSubmit = (data) => loginMutation.mutate(data);

  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center p-4 relative overflow-hidden">

      {/* ── Background effects ──────────────────────────────────── */}
      <Orb
        delay={0}
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full
          bg-violet-600/10 blur-3xl pointer-events-none"
      />
      <Orb
        delay={2}
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full
          bg-cyan-600/08 blur-3xl pointer-events-none"
      />
      <Orb
        delay={4}
        className="absolute top-3/4 left-1/2 w-64 h-64 rounded-full
          bg-violet-800/10 blur-3xl pointer-events-none"
      />

      {/* ── Grid pattern overlay ────────────────────────────────── */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(124,58,237,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124,58,237,0.5) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* ── Main card ───────────────────────────────────────────── */}
      <motion.div
        initial={{   opacity: 0, y: 24, scale: 0.98 }}
        animate={{   opacity: 1, y: 0,  scale: 1    }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo + heading */}
        <div className="text-center mb-8">
          <motion.div
            initial={{   scale: 0 }}
            animate={{   scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
            className="
              inline-flex w-16 h-16 rounded-2xl mb-4
              bg-gradient-to-br from-violet-600 to-cyan-500
              items-center justify-center shadow-glow-violet
            "
          >
            <GraduationCap className="w-8 h-8 text-white" />
          </motion.div>

          <motion.h1
            initial={{   opacity: 0, y: 10 }}
            animate={{   opacity: 1, y: 0  }}
            transition={{ delay: 0.15 }}
            className="text-3xl font-display font-bold gradient-text"
          >
            EduBooking AI
          </motion.h1>

          <motion.p
            initial={{   opacity: 0 }}
            animate={{   opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 mt-2"
          >
            Sign in to your account
          </motion.p>
        </div>

        {/* Form card */}
        <motion.div
          initial={{   opacity: 0, y: 16 }}
          animate={{   opacity: 1, y: 0  }}
          transition={{ delay: 0.25 }}
          className="glass-card rounded-2xl p-8"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            <Input
              label="Email Address"
              type="email"
              placeholder="you@university.edu"
              icon={<Mail className="w-4 h-4" />}
              error={errors.email?.message}
              required
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              icon={<Lock className="w-4 h-4" />}
              error={errors.password?.message}
              required
              {...register('password')}
            />

            {/* Forgot password */}
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-sm text-violet-400 hover:text-violet-300 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={loginMutation.isPending}
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              Sign In
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-app-border" />
            <span className="text-xs text-slate-500">or</span>
            <div className="flex-1 h-px bg-app-border" />
          </div>

          {/* Test credentials hint */}
          <motion.div
            initial={{   opacity: 0 }}
            animate={{   opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="
              flex items-start gap-2.5 p-3.5 rounded-xl
              bg-violet-500/5 border border-violet-500/20
            "
          >
            <Sparkles className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-violet-300">
                Test Credentials
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Admin: admin@edubooking.com / Admin@1234
              </p>
            </div>
          </motion.div>

          {/* Register link */}
          <p className="text-center text-sm text-slate-500 mt-6">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
            >
              Create one free
            </Link>
          </p>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{   opacity: 0 }}
          animate={{   opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-xs text-slate-600 mt-6"
        >
          By signing in, you agree to our Terms of Service and Privacy Policy
        </motion.p>
      </motion.div>
    </div>
  );
}