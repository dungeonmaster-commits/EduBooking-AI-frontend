import { useForm }           from 'react-hook-form';
import { zodResolver }       from '@hookform/resolvers/zod';
import { z }                 from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { motion }            from 'framer-motion';
import {
  Mail, Lock, User, GraduationCap,
  ArrowRight, BookOpen, Cpu,
} from 'lucide-react';
import { useMutation }  from '@tanstack/react-query';
import toast            from 'react-hot-toast';
import { useState }     from 'react';
import Button           from '../../components/ui/Button';
import Input            from '../../components/ui/Input';
import { cn }           from '../../utils/cn';
import { authApi }      from '../../api';
import { useAuthStore } from '../../store/auth.store';

// ── Validation ────────────────────────────────────────────────────────────────
const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required').trim(),
  lastName:  z.string().min(1, 'Last name is required').trim(),
  email:     z.string().email('Invalid email address'),
  password:  z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/,      'Must contain uppercase letter')
    .regex(/[0-9]/,      'Must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Must contain a special character'),
  role: z.enum(['STUDENT', 'INSTRUCTOR']),
});

// ── Role selector card ────────────────────────────────────────────────────────
const RoleCard = ({ role, icon: Icon, title, description, selected, onClick }) => (
  <motion.button
    type="button"
    onClick={onClick}
    whileTap={{ scale: 0.98 }}
    className={cn(
      'flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border',
      'transition-all duration-200 text-center cursor-pointer',
      selected
        ? 'border-violet-500/60 bg-violet-500/10 text-violet-300'
        : 'border-app-border bg-app-surface text-slate-400 hover:border-slate-600 hover:text-slate-300'
    )}
  >
    <div className={cn(
      'w-10 h-10 rounded-xl flex items-center justify-center',
      selected ? 'bg-violet-500/20' : 'bg-app-card'
    )}>
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-slate-500 mt-0.5">{description}</p>
    </div>
  </motion.button>
);

// ── Password strength indicator ───────────────────────────────────────────────
const PasswordStrength = ({ password }) => {
  const checks = [
    { label: '8+ characters', pass: password?.length >= 8 },
    { label: 'Uppercase',     pass: /[A-Z]/.test(password || '') },
    { label: 'Number',        pass: /[0-9]/.test(password || '') },
    { label: 'Special char',  pass: /[^A-Za-z0-9]/.test(password || '') },
  ];

  const passed  = checks.filter((c) => c.pass).length;
  const strength = passed === 0 ? 0 : passed <= 2 ? 1 : passed === 3 ? 2 : 3;

  const colors  = ['bg-app-border', 'bg-rose-500', 'bg-amber-500', 'bg-emerald-500'];
  const labels  = ['', 'Weak', 'Good', 'Strong'];

  if (!password) return null;

  return (
    <div className="space-y-2">
      {/* Strength bar */}
      <div className="flex gap-1.5">
        {[1, 2, 3].map((level) => (
          <div
            key={level}
            className={cn(
              'flex-1 h-1.5 rounded-full transition-all duration-300',
              strength >= level ? colors[strength] : 'bg-app-border'
            )}
          />
        ))}
        <span className={cn(
          'text-xs font-medium ml-1',
          strength === 1 ? 'text-rose-400'
            : strength === 2 ? 'text-amber-400'
            : strength === 3 ? 'text-emerald-400'
            : 'text-slate-500'
        )}>
          {labels[strength]}
        </span>
      </div>

      {/* Check list */}
      <div className="grid grid-cols-2 gap-1">
        {checks.map(({ label, pass }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className={cn(
              'w-3.5 h-3.5 rounded-full flex items-center justify-center text-xs shrink-0',
              pass ? 'bg-emerald-500/20 text-emerald-400' : 'bg-app-border text-slate-600'
            )}>
              {pass ? '✓' : '·'}
            </div>
            <span className={cn(
              'text-xs',
              pass ? 'text-slate-400' : 'text-slate-600'
            )}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
export default function RegisterPage() {
  const navigate    = useNavigate();
  const { setAuth } = useAuthStore();
  const [selectedRole, setSelectedRole] = useState('STUDENT');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver:      zodResolver(registerSchema),
    defaultValues: { role: 'STUDENT' },
  });

  const password = watch('password');

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setValue('role', role, { shouldValidate: true });
  };

  const registerMutation = useMutation({
    mutationFn: (data) => authApi.register(data),
    onSuccess:  (response) => {
      const { user, tokens } = response.data;
      setAuth(user, tokens.accessToken, tokens.refreshToken);
      toast.success(`Welcome to EduBooking, ${user.profile?.firstName}! 🎉`);
      navigate('/dashboard');
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Registration failed');
    },
  });

  const onSubmit = (data) => registerMutation.mutate(data);

  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center p-4 relative overflow-hidden">

      {/* Background orbs */}
      <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full bg-violet-600/08 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 rounded-full bg-cyan-600/06 blur-3xl pointer-events-none" />

      <motion.div
        initial={{   opacity: 0, y: 24 }}
        animate={{   opacity: 1, y: 0  }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/login" className="inline-flex items-center justify-center">
            <div className="
              w-14 h-14 rounded-2xl mb-4
              bg-gradient-to-br from-violet-600 to-cyan-500
              flex items-center justify-center shadow-glow-violet
            ">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
          </Link>
          <h1 className="text-3xl font-display font-bold gradient-text">
            Join EduBooking
          </h1>
          <p className="text-slate-400 mt-2">
            Create your account and start learning
          </p>
        </div>

        {/* Form card */}
        <div className="glass-card rounded-2xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            {/* Role selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">
                I am a <span className="text-rose-400">*</span>
              </label>
              <div className="flex gap-3">
                <RoleCard
                  role="STUDENT"
                  icon={BookOpen}
                  title="Student"
                  description="Browse & book resources"
                  selected={selectedRole === 'STUDENT'}
                  onClick={() => handleRoleSelect('STUDENT')}
                />
                <RoleCard
                  role="INSTRUCTOR"
                  icon={Cpu}
                  title="Instructor"
                  description="Create & manage resources"
                  selected={selectedRole === 'INSTRUCTOR'}
                  onClick={() => handleRoleSelect('INSTRUCTOR')}
                />
              </div>
              {errors.role && (
                <p className="text-xs text-rose-400">⚠ {errors.role.message}</p>
              )}
            </div>

            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="First Name"
                placeholder="Rahul"
                icon={<User className="w-4 h-4" />}
                error={errors.firstName?.message}
                required
                {...register('firstName')}
              />
              <Input
                label="Last Name"
                placeholder="Sharma"
                error={errors.lastName?.message}
                required
                {...register('lastName')}
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              placeholder="you@university.edu"
              icon={<Mail className="w-4 h-4" />}
              error={errors.email?.message}
              required
              {...register('email')}
            />

            <div className="space-y-2">
              <Input
                label="Password"
                type="password"
                placeholder="Create a strong password"
                icon={<Lock className="w-4 h-4" />}
                error={errors.password?.message}
                required
                {...register('password')}
              />
              <PasswordStrength password={password} />
            </div>

            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={registerMutation.isPending}
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              Create Account
            </Button>
          </form>

          {/* Login link */}
          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
            >
              Sign in instead
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          By creating an account, you agree to our Terms of Service
        </p>
      </motion.div>
    </div>
  );
}