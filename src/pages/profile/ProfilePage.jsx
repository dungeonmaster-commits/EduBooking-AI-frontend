// import { useState }      from 'react';
// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { useForm }       from 'react-hook-form';
// import { zodResolver }   from '@hookform/resolvers/zod';
// import { z }             from 'zod';
// import { motion }        from 'framer-motion';
// import { User, Github, Linkedin, BookOpen, Edit2, Save, X } from 'lucide-react';
// import { useAuthStore }  from '../../store/auth.store';
// import Card              from '../../components/ui/Card';
// import Button            from '../../components/ui/Button';
// import Input             from '../../components/ui/Input';
// import Avatar            from '../../components/ui/Avatar';
// import Badge             from '../../components/ui/Badge';
// import Skeleton          from '../../components/ui/Skeleton';
// import toast             from 'react-hot-toast';
// import client            from '../../api/client';

// const profileSchema = z.object({
//   firstName:   z.string().min(1).trim(),
//   lastName:    z.string().min(1).trim(),
//   bio:         z.string().max(500).optional(),
//   branch:      z.string().optional(),
//   semester:    z.coerce.number().int().min(1).max(12).optional(),
//   university:  z.string().optional(),
//   linkedinUrl: z.string().url().optional().or(z.literal('')),
//   githubUrl:   z.string().url().optional().or(z.literal('')),
//   skills:      z.string().optional(),
// });

// export default function ProfilePage() {
//   const { user, setUser } = useAuthStore();
//   const [editing, setEditing] = useState(false);
//   const qc = useQueryClient();

//   const { data, isLoading } = useQuery({
//     queryKey: ['my-profile'],
//     queryFn:  () => client.get('/users/profile'),
//   });

//   const profile = data?.data;

//   const { register, handleSubmit, reset, formState: { errors } } = useForm({
//     resolver:      zodResolver(profileSchema),
//     defaultValues: {
//       firstName:   profile?.profile?.firstName   || '',
//       lastName:    profile?.profile?.lastName    || '',
//       bio:         profile?.profile?.bio         || '',
//       branch:      profile?.profile?.branch      || '',
//       semester:    profile?.profile?.semester    || '',
//       university:  profile?.profile?.university  || '',
//       linkedinUrl: profile?.profile?.linkedinUrl || '',
//       githubUrl:   profile?.profile?.githubUrl   || '',
//       skills:      profile?.profile?.skills?.join(', ') || '',
//     },
//   });

//   const updateMutation = useMutation({
//     mutationFn: (data) => client.put('/users/profile', {
//       ...data,
//       skills:   data.skills ? data.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
//       semester: data.semester ? Number(data.semester) : undefined,
//       linkedinUrl: data.linkedinUrl || undefined,
//       githubUrl:   data.githubUrl   || undefined,
//     }),
//     onSuccess: (res) => {
//       qc.invalidateQueries(['my-profile']);
//       setEditing(false);
//       toast.success('Profile updated!');
//     },
//     onError: () => toast.error('Update failed'),
//   });

//   if (isLoading) return (
//     <div className="space-y-6 max-w-2xl mx-auto">
//       <Skeleton className="h-8 w-32" />
//       <Skeleton.Card />
//       <Skeleton.Card />
//     </div>
//   );

//   const p    = profile?.profile;
//   const name = p ? `${p.firstName} ${p.lastName}` : user?.email;

//   return (
//     <div className="space-y-6 max-w-2xl mx-auto">

//       {/* Header */}
//       <div className="flex items-center justify-between">
//         <h1 className="text-2xl font-display font-bold text-slate-100">
//           My Profile
//         </h1>
//         <Button
//           variant={editing ? 'ghost' : 'secondary'}
//           size="sm"
//           icon={editing ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
//           onClick={() => { setEditing(!editing); reset(); }}
//         >
//           {editing ? 'Cancel' : 'Edit Profile'}
//         </Button>
//       </div>

//       {/* Profile card */}
//       <Card padding="md">
//         <div className="flex items-start gap-5">
//           <Avatar name={name} src={p?.avatarUrl} size="2xl" />
//           <div className="flex-1">
//             <h2 className="text-xl font-bold text-slate-100">{name}</h2>
//             <p className="text-slate-400 text-sm mt-0.5">{profile?.email}</p>
//             <div className="flex gap-2 mt-2">
//               <Badge variant={profile?.role}>{profile?.role}</Badge>
//               {p?.branch && <Badge variant="default">{p.branch}</Badge>}
//               {p?.semester && (
//                 <Badge variant="cyan">Semester {p.semester}</Badge>
//               )}
//             </div>
//             {p?.bio && (
//               <p className="text-sm text-slate-400 mt-3 leading-relaxed">
//                 {p.bio}
//               </p>
//             )}
//             {/* Social links */}
//             <div className="flex gap-3 mt-3">
//               {p?.githubUrl && (
//                 <a href={p.githubUrl} target="_blank" rel="noreferrer"
//                   className="flex items-center gap-1.5 text-xs text-slate-400
//                     hover:text-violet-400 transition-colors">
//                   <Github className="w-4 h-4" /> GitHub
//                 </a>
//               )}
//               {p?.linkedinUrl && (
//                 <a href={p.linkedinUrl} target="_blank" rel="noreferrer"
//                   className="flex items-center gap-1.5 text-xs text-slate-400
//                     hover:text-cyan-400 transition-colors">
//                   <Linkedin className="w-4 h-4" /> LinkedIn
//                 </a>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Skills */}
//         {p?.skills?.length > 0 && (
//           <div className="mt-5 pt-4 border-t border-app-border">
//             <p className="text-xs font-medium text-slate-500 mb-2">SKILLS</p>
//             <div className="flex flex-wrap gap-2">
//               {p.skills.map((skill) => (
//                 <span key={skill}
//                   className="px-2.5 py-1 rounded-lg bg-app-surface
//                     border border-app-border text-xs text-slate-300">
//                   {skill}
//                 </span>
//               ))}
//             </div>
//           </div>
//         )}
//       </Card>

//       {/* Edit form */}
//       {editing && (
//         <motion.div
//           initial={{ opacity: 0, y: 10 }}
//           animate={{ opacity: 1, y: 0 }}
//         >
//           <Card padding="md">
//             <Card.Header>
//               <Card.Title>Edit Profile</Card.Title>
//             </Card.Header>
//             <form onSubmit={handleSubmit((d) => updateMutation.mutate(d))}
//               className="space-y-4">
//               <div className="grid grid-cols-2 gap-3">
//                 <Input label="First Name" error={errors.firstName?.message}
//                   {...register('firstName')} />
//                 <Input label="Last Name"  error={errors.lastName?.message}
//                   {...register('lastName')} />
//               </div>
//               <div>
//                 <label className="text-sm font-medium text-slate-300 mb-1.5 block">
//                   Bio
//                 </label>
//                 <textarea rows={3} placeholder="Tell us about yourself..."
//                   className="w-full bg-app-surface border border-app-border
//                     rounded-xl px-4 py-2.5 text-sm text-slate-300
//                     placeholder:text-slate-500 resize-none
//                     focus:outline-none focus:ring-2 focus:ring-violet-500/40"
//                   {...register('bio')}
//                 />
//               </div>
//               <div className="grid grid-cols-2 gap-3">
//                 <Input label="Branch" placeholder="Computer Science"
//                   {...register('branch')} />
//                 <Input label="Semester" type="number" placeholder="5"
//                   {...register('semester')} />
//               </div>
//               <Input label="University" placeholder="Your university name"
//                 {...register('university')} />
//               <Input label="GitHub URL"   placeholder="https://github.com/..."
//                 icon={<Github   className="w-4 h-4" />}
//                 error={errors.githubUrl?.message}
//                 {...register('githubUrl')} />
//               <Input label="LinkedIn URL" placeholder="https://linkedin.com/in/..."
//                 icon={<Linkedin className="w-4 h-4" />}
//                 error={errors.linkedinUrl?.message}
//                 {...register('linkedinUrl')} />
//               <Input label="Skills"
//                 placeholder="Node.js, React, PostgreSQL (comma separated)"
//                 icon={<BookOpen className="w-4 h-4" />}
//                 hint="Separate skills with commas"
//                 {...register('skills')} />
//               <div className="flex justify-end gap-3 pt-2">
//                 <Button variant="ghost" type="button"
//                   onClick={() => setEditing(false)}>
//                   Cancel
//                 </Button>
//                 <Button type="submit" loading={updateMutation.isPending}
//                   icon={<Save className="w-4 h-4" />}>
//                   Save Changes
//                 </Button>
//               </div>
//             </form>
//           </Card>
//         </motion.div>
//       )}
//     </div>
//   );
// }

export default function ProfilePage() { return <div className="text-white">Profile</div> }