import {
  BookOpen,
  Brain,
  Gamepad2,
  Headphones,
  Home as HomeIcon,
  ListTodo,
  MessageCircle,
  Settings as SettingsIcon,
  Sparkles,
  Trophy,
  UserRound,
  Users,
  Wind,
} from 'lucide-react';

export const navCategories = [
  {
    title: 'Academics & Flow',
    items: [
      { href: '/home', label: 'Today', icon: HomeIcon },
      { href: '/tasks', label: 'Tasks', icon: ListTodo },
      { href: '/exam-mode', label: 'Exam Mode', icon: BookOpen },
      { href: '/peer', label: 'Peer Pods', icon: Users },
    ],
  },
  {
    title: 'Mind & Recovery',
    items: [
      { href: '/games', label: 'Mini-Games', icon: Gamepad2 },
      { href: '/wellness', label: 'Reset Room', icon: Wind },
      { href: '/music', label: 'Soundscapes', icon: Headphones },
      { href: '/scenarios', label: 'Pressure Prep', icon: Brain },
    ],
  },
  {
    title: 'Companion & You',
    items: [
      { href: '/sparks', label: "Sprouty's Garden", icon: Sparkles },
      { href: '/emoai', label: 'Sprouty Chat', icon: MessageCircle },
      { href: '/progress', label: 'Progress & XP', icon: Trophy },
      { href: '/profile', label: 'My Profile', icon: UserRound },
      { href: '/settings', label: 'Settings', icon: SettingsIcon },
    ],
  },
];
