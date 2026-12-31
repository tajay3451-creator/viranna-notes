import type { NoteCard } from '../types';
import { getOffsetDateISO, getTodayISO } from '../utils/dateUtils';

export function getSampleNotes(): NoteCard[] {
  const today = getTodayISO();
  const yesterday = getOffsetDateISO(-1);
  const now = new Date().toISOString();

  return [
    {
      id: 'sample_market',
      title: 'बाजार यादी (Market)',
      date: today,
      category: 'market',
      color: 'yellow',
      listType: 'checklist',
      pinned: true,
      archived: false,
      createdAt: now,
      updatedAt: now,
      items: [
        { id: 'sm_1', text: 'दूध व दही (Milk & Curd)', done: true, amount: '2 L / ₹120' },
        { id: 'sm_2', text: 'कांदा व बटाटा (Onions & Potatoes)', done: false, amount: '2 kg / ₹90' },
        { id: 'sm_3', text: 'ताजी कोथिंबीर (Coriander)', done: false, amount: '₹20' },
        { id: 'sm_4', text: 'तांदूळ (Rice)', done: false, amount: '5 kg' },
      ],
    },
    {
      id: 'sample_morning',
      title: 'आजची कामे (Today Tasks)',
      date: today,
      category: 'home',
      color: 'green',
      listType: 'checklist',
      pinned: false,
      archived: false,
      createdAt: now,
      updatedAt: now,
      items: [
        { id: 'sh_1', text: 'वीज बिल भरणे (Pay electricity bill)', done: false, amount: '₹850' },
        { id: 'sh_2', text: 'डॉक्टर भेट - संध्याकाळी ५ (Doctor visit 5 PM)', done: false },
        { id: 'sh_3', text: 'सकाळचे चालणे (Morning walk)', done: true },
      ],
    },
    {
      id: 'sample_health',
      title: 'औषधे व आठवण (Health)',
      date: yesterday,
      category: 'health',
      color: 'blue',
      listType: 'bullet',
      pinned: false,
      archived: false,
      createdAt: now,
      updatedAt: now,
      items: [
        { id: 'sd_1', text: 'सकाळी नाश्त्यानंतर गोळी घेणे', done: true },
        { id: 'sd_2', text: 'दररोज २ लिटर पाणी पिणे', done: false },
        { id: 'sd_3', text: 'रक्तदाब तपासणी (BP Check)', done: true, amount: '120/80' },
      ],
    },
    {
      id: 'sample_bills',
      title: 'महिना खर्च (Expenses)',
      date: today,
      category: 'bills',
      color: 'pink',
      listType: 'checklist',
      pinned: false,
      archived: false,
      createdAt: now,
      updatedAt: now,
      items: [
        { id: 'sb_1', text: 'मोबाइल रिचार्ज (Mobile recharge)', done: true, amount: '₹299' },
        { id: 'sb_2', text: 'किराणा दुकान उधारी (Grocery bill)', done: false, amount: '₹1,450' },
        { id: 'sb_3', text: 'गॅस सिलेंडर (Gas cylinder)', done: false, amount: '₹805' },
      ],
    },
  ];
}
