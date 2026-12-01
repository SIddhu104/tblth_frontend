import { Activity, BookOpen, ClipboardList, FileVideo, GraduationCap, LayoutDashboard, MessageSquare, Send, ShieldCheck, Users, Video, Wallet } from 'lucide-react';

export const adminMenu = [
  ["overview", "Overview", LayoutDashboard],
  ["lectures", "Paid lectures", BookOpen],
  ["live-classes", "Live classes", Video],
  ["courses", "Courses & playlists", GraduationCap],
  ["videos", "YouTube videos", FileVideo],
  ["plans", "Membership plans", Wallet],
  ["students", "Students", Users],
  ["admins", "Admin team", ShieldCheck],
  ["payments", "Payments", ClipboardList],
  ["messages", "Contact inbox", MessageSquare],
  ["announcements", "Announcements", Send],
  ["offers", "Offers & discounts", Wallet],
  ["export", "Export students", ClipboardList],
  ["audit", "Audit log", Activity],
  ["site-content", "About / Terms / Privacy", BookOpen],
];
