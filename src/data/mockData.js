// src/data/mockData.js

export const TIMEOUT_DURATION_MS = 3 * 60 * 60 * 1000  // 3 hours in ms

export const mockConversations = [
  {
    id: 1,
    customer: 'Faruq Muhammad',
    phone: '+234 (070) 123-4567',
    lastMessage: 'Hi, I need help with my recent transaction',
    time: '2 min ago',
    unread: 2,
    status: 'open',
    dispute: { id: '#D-3842', status: 'open' },
    assignedTo: null,            // null = unassigned, sits in shared pool
    lockedBy: null,              // the agent currently handling this chat
    lockedAt: null,              // timestamp of when the chat was locked
    lastCustomerReplyAt: Date.now() - (10 * 60 * 1000),  // 10 mins ago
    messages: // Chat 1 - Lost Card Report
[
  { sender: 'customer', text: 'Hi, I think I lost my debit card somewhere at the mall.',                        time: '09:10 AM', senderName: 'Faruq Muhammad' },
  { sender: 'agent',    text: 'I’m sorry to hear that, David. Let me block your card immediately.',           time: '09:12 AM', senderName: 'Mayowa Ifayibi' },
  { sender: 'agent',    text: 'May I have your 16-digit card number or account number to proceed?',           time: '09:13 AM', senderName: 'Mayowa Ifayibi' },
  { sender: 'customer', text: 'It\'s 4532 9876 1234 5678.',                                                    time: '09:15 AM', senderName: 'Faruq Muhammad' },
  { sender: 'agent',    text: 'Got it. I’ve temporarily blocked the card. A new one will be couriered to your registered address within 3 working days.', time: '09:20 AM', senderName: 'Mayowa Ifayibi' },
  { sender: 'customer', text: 'Thank you so much for the quick help!',                                         time: '09:22 AM', senderName: 'Faruq Muhammad' }
]
  },
  {
    id: 2,
    customer: 'Peter Ayenoto',
    phone: '+234 (070) 123-4567',
    lastMessage: 'Thank you for your help!',
    time: '15 min ago',
    unread: 0,
    status: 'resolved',
    dispute: { id: '#D-3820', status: 'resolved' },
    assignedTo: 'Sadiq Mahi',
    lockedBy: null,
    lockedAt: null,
    lastCustomerReplyAt: Date.now() - (20 * 60 * 1000),
    messages: // Chat 2 - Fraudulent Transaction
[
  { sender: 'customer', text: 'I see a transaction of N450.00 on my app that I did NOT make.',               time: '11:05 AM', senderName: 'Peter Ayenoto' },
  { sender: 'agent',    text: 'That sounds concerning, Megan. I will file a dispute case for you right away.', time: '11:07 AM', senderName: 'Sadiq Mahi' },
  { sender: 'agent',    text: 'Can you confirm the last 4 digits of your account and the exact date of this charge?', time: '11:08 AM', senderName: 'Sadiq Mahi' },
  { sender: 'customer', text: 'Yes, it\'s #7890 and the date shows as yesterday, June 30th.',                time: '11:10 AM', senderName: 'Peter Ayenoto' },
  { sender: 'agent',    text: 'Perfect. I’ve lodged a provisional credit to your account while we investigate. This will take up to 10 business days.', time: '11:18 AM', senderName: 'Sadiq Mahi' },
  { sender: 'customer', text: 'That’s a relief. Thank you for your assistance!',                              time: '11:20 AM', senderName: 'Peter Ayenoto' }
]
  },
  {
    id: 3,
    customer: 'Hanan Tahir',
    phone: '+234 (070) 123-4567',
    lastMessage: 'When will my refund be processed?',
    time: '1 hour ago',
    unread: 1,
    status: 'pending',
    dispute: { id: '#D-3911', status: 'investigation' },
    assignedTo: 'Folashade Yemita',
    lockedBy: 'Folashade Yemita',
    lockedAt: Date.now() - (2 * 60 * 60 * 1000),   // locked 2hrs ago
    lastCustomerReplyAt: Date.now() - (2 * 60 * 60 * 1000),
    messages: // Chat 3 - Transfer Limit Request
[
  { sender: 'customer', text: 'I need to transfer N25,000 to a contractor today, but my daily limit is N10,000.', time: '02:30 PM', senderName: 'Hanan Tahir' },
  { sender: 'agent',    text: 'Hi Hanan. I can help you with a temporary limit increase. Is this a domestic or international transfer?', time: '02:33 PM', senderName: 'Folashade Yemita' },
  { sender: 'customer', text: 'It\'s domestic, to a local business account.',                                time: '02:35 PM', senderName: 'Hanan Tahir' },
  { sender: 'agent',    text: 'Understood. I’ve raised your daily limit to N30,000 just for today. You can proceed with the transfer now.', time: '02:40 PM', senderName: 'Folashade Yemita' },
  { sender: 'customer', text: 'Done! It went through. Thank you for the fast resolution.',                   time: '02:45 PM', senderName: 'Hanan Tahir' },
  { sender: 'agent',    text: 'You\'re welcome, Hanan. The limit will reset automatically at midnight.',     time: '02:46 PM', senderName: 'Folashade Yemita' }
]
  },
  {
    id: 4,
    customer: 'Umar Abubakar',
    phone: '++234 (070) 123-4567',
    lastMessage: 'The product arrived damaged',
    time: '3 hours ago',
    unread: 1,
    status: 'open',
    dispute: { id: '#D-3947', status: 'open' },
    assignedTo: null,
    lockedBy: null,
    lockedAt: null,
    lastCustomerReplyAt: Date.now() - (3 * 60 * 60 * 1000 + 5 * 60 * 1000), // OVER 3hrs — triggers timeout
    messages: // Chat 4 - OTP / Login Issue
[
  { sender: 'customer', text: 'I\'m trying to log into the Summit Bank app but the OTP never arrives on my phone.', time: '10:20 AM', senderName: 'Umar Abubakar' },
  { sender: 'agent',    text: 'Good morning, Umar. Let me check your registered mobile number in our system.', time: '10:22 AM', senderName: 'Habib Akeem' },
  { sender: 'agent',    text: 'I see your number is +234 080-345 6789. Is that correct?',                      time: '10:24 AM', senderName: 'Habib Akeem' },
  { sender: 'customer', text: 'Yes, that\'s correct. I have full signal but no SMS.',                       time: '10:25 AM', senderName: 'Umar Abubakar' },
  { sender: 'agent',    text: 'I\'ve reset your OTP channel. Please try again now – and check your spam folder just in case.', time: '10:30 AM', senderName: 'Habib Akeem' },
  { sender: 'customer', text: 'Got it this time! I’m logged in. Thanks a million!',                         time: '10:32 AM', senderName: 'Umar Abubakar' }
]
  },
  {
    id: 5,
    customer: 'Idris Madaki',
    phone: '+234 (070) 123-4567',
    lastMessage: 'Can I change my shipping address?',
    time: 'Yesterday',
    unread: 0,
    status: 'resolved',
    dispute: { id: '#D-3984', status: 'resolved' },
    assignedTo: 'Sadiq Mahi',
    lockedBy: null,
    lockedAt: null,
    lastCustomerReplyAt: Date.now() - (24 * 60 * 60 * 1000),
    messages: // Chat 5 - Loan Status Check
[
  { sender: 'customer', text: 'I applied for a home loan last week. Do you have any update on the approval?', time: '03:15 PM', senderName: 'Idris Madaki' },
  { sender: 'agent',    text: 'Hi Idris. Let me pull up your application reference number. Can you give me that?', time: '03:18 PM', senderName: 'Sadiq Mahi' },
  { sender: 'customer', text: 'Sure, it\'s HL-2026-0842.',                                                   time: '03:20 PM', senderName: 'Idris Madaki' },
  { sender: 'agent',    text: 'Thank you. I see that your application is currently in the final underwriting stage. We are just waiting for the property valuation report.', time: '03:25 PM', senderName: 'Sadiq Mahi' },
  { sender: 'agent',    text: 'I\'ve flagged it as urgent for you. You should receive the final decision via email by tomorrow morning.', time: '03:28 PM', senderName: 'Sadiq Mahi' },
  { sender: 'customer', text: 'That\'s great to hear. I\'ll keep an eye out. Thanks, Sadiq!',                time: '03:30 PM', senderName: 'Idris Madaki' }
]
  },
  {
    id: 6,
    customer: 'Sadiq Jimbe',
    phone: '+234 (070) 123-4567',
    lastMessage: 'You are welcome, Sadiq. The reversal will reflect in 2-3 business days.',
    time: '2 days ago',
    unread: 0,
    status: 'resolved',
    dispute: { id: '#D-4001', status: 'investigation' },
    assignedTo: 'Habib Akeem',
    lockedBy: null,
    lockedAt: null,
    lastCustomerReplyAt: Date.now() - (48 * 60 * 60 * 1000),
    messages: // Chat 6 - Credit Card Fee Waiver
[
  { sender: 'customer', text: 'Hi, I just saw a $120 annual fee charged on my credit card statement. Can this be waived?', time: '01:10 PM', senderName: 'Sadiq Jimbe' },
  { sender: 'agent',    text: 'Hello Sadiq. I can definitely review that for you. May I have your credit card number?', time: '01:12 PM', senderName: 'Habib Akeem' },
  { sender: 'customer', text: 'It ends with 4567.',                                                              time: '01:15 PM', senderName: 'Sadiq Jimbe' },
  { sender: 'agent',    text: 'Thanks. I see you have been a loyal customer with great spending. I’ve approved a full reversal of the annual fee as a one-time goodwill gesture.', time: '01:22 PM', senderName: 'Habib Akeem' },
  { sender: 'customer', text: 'Wow, that was fast! Really appreciate it.',                                       time: '01:23 PM', senderName: 'Sadiq Jimbe' },
  { sender: 'agent',    text: 'You are welcome, Sadiq. The reversal will reflect in 2-3 business days.',         time: '01:25 PM', senderName: 'Habib Akeem' }
]
  },
  {
    id: 7,
    customer: 'Muhammad Monguno',
    phone: '+234 (070) 123-4567',
    lastMessage: 'Perfect. I will head over later. Thanks, Mayowa!',
    time: '2 days ago',
    unread: 0,
    status: 'open',
    assignedTo: 'Mayowa Ifayibi',
    lockedBy: null,
    lockedAt: null,
    lastCustomerReplyAt: Date.now() - (18 * 60 * 60 * 1000),
    messages: // Chat 7 - Account Statement Request
[
  { sender: 'customer', text: 'I need my last 6 months of bank statements stamped for a visa application.',     time: '08:45 AM', senderName: 'Muhammad Monguno' },
  { sender: 'agent',    text: 'Good morning, Muhammad. You can get that instantly via our mobile app under "e-Statements".', time: '08:48 AM', senderName: 'Mayowa Ifayibi' },
  { sender: 'customer', text: 'I need a physical stamped copy with the banks official chop. The embassy requires it.', time: '08:50 AM', senderName: 'Muhammad Monguno' },
  { sender: 'agent',    text: 'Understood. I’ve placed a request for a certified hard copy. It will be ready for pickup at your home branch by 4 PM today.', time: '08:55 AM', senderName: 'Mayowa Ifayibi' },
  { sender: 'customer', text: 'Perfect. I will head over later. Thanks, Mayowa!',                                 time: '08:57 AM', senderName: 'Muhammad Monguno' }
]
  },
  {
    id: 8,
    customer: 'Auwal Bdulazeez',
    phone: '+234 (070) 123-4567',
    lastMessage: 'Yes, a small service charge of N150 will be deducted from your account. I have noted that for you.',
    time: '2 days ago',
    unread: 0,
    status: 'open',
    assignedTo: 'Folashade Yemita',
    lockedBy: null,
    lockedAt: null,
    lastCustomerReplyAt: Date.now() - (28 * 60 * 60 * 1000),
    messages: // Chat 8 - Stop Cheque Payment
[
  { sender: 'customer', text: 'I wrote a cheque to a supplier but I want to cancel it. It has not been cashed yet.', time: '04:20 PM', senderName: 'Auwal Bdulazeez' },
  { sender: 'agent',    text: 'Hi Auwal. I can issue a stop payment order for that cheque. Do you have the cheque number and amount?', time: '04:22 PM', senderName: 'Folashade Yemita' },
  { sender: 'customer', text: 'Yes, it is cheque #005912 for N3,200.00.',                                       time: '04:25 PM', senderName: 'Auwal Bdulazeez' },
  { sender: 'agent',    text: 'Got it. I’ve placed a stop payment on that specific cheque. The system will reject it if anyone tries to clear it.', time: '04:30 PM', senderName: 'Folashade Yemita' },
  { sender: 'customer', text: 'Great. Just to confirm, is there a fee for this service?',                       time: '04:32 PM', senderName: 'Auwal Bdulazeez' },
  { sender: 'agent',    text: 'Yes, a small service charge of N150 will be deducted from your account. I have noted that for you.', time: '04:35 PM', senderName: 'Folashade Yemita' }
]
  },
  {
    id: 9,
    customer: 'Courage Agho',
    phone: '+234 (070) 123-4567',
    lastMessage: 'Done! Your FD will automatically roll over on the maturity date. You will receive an SMS confirmation shortly.',
    time: '2 days ago',
    unread: 0,
    status: 'resolved',
    assignedTo: 'Sadiq Mahi',
    lockedBy: null,
    lockedAt: null,
    lastCustomerReplyAt: Date.now() - (38 * 60 * 60 * 1000),
    messages: // Chat 9 - FD Maturity Options
[
  { sender: 'customer', text: 'My Fixed Deposit matures in 3 days. What are my options for renewal?',          time: '11:30 AM', senderName: 'Courage Agho' },
  { sender: 'agent',    text: 'Hi Courage. You can either auto-renew it at the current prevailing rate, or transfer the principal + interest to your savings account.', time: '11:33 AM', senderName: 'Sadiq Mahi' },
  { sender: 'customer', text: 'What is the current rate for a 12-month FD? I am thinking of renewing.',         time: '11:35 AM', senderName: 'Courage Agho' },
  { sender: 'agent',    text: 'Currently, it is 4.25% per annum. If you prefer, I can set it to auto-renew for another 12 months at that rate.', time: '11:40 AM', senderName: 'Sadiq Mahi' },
  { sender: 'customer', text: 'Yes, please proceed with that. No need to transfer out.',                      time: '11:42 AM', senderName: 'Courage Agho' },
  { sender: 'agent',    text: 'Done! Your FD will automatically roll over on the maturity date. You will receive an SMS confirmation shortly.', time: '11:45 AM', senderName: 'Sadiq Mahi' }
]
  }
]

export const mockTeamMembers = [
  { name: 'Folashade Yemita', email: 'folashade@summit.com', role: 'Senior Support Agent', avatar: 'FY', status: 'online',  handledToday: 12, rating: 4.8 },
  { name: 'Sadiq Mahi',     email: 'sadiq@summit.com',  role: 'Support Agent',        avatar: 'MC', status: 'online',  handledToday: 8,  rating: 4.6 },
  { name: 'Habib Akeem',    email: 'habib@summit.com',  role: 'Support Agent',        avatar: 'ED', status: 'online',  handledToday: 10, rating: 4.7 },
  { name: 'Mayowa Ifayibi',  email: 'mayowa@summit.com', role: 'Team Lead',            avatar: 'JW', status: 'offline', handledToday: 5,  rating: 4.9 },
]

export const mockMessageHistory = [
  ...mockConversations.map((conv, idx) => ({
    id: idx + 1,
    customer: conv.customer,
    phone: conv.phone,
    lastMessage: conv.lastMessage,
    date: new Date(Date.now() - (idx * 3600000)).toLocaleDateString(),
    agent: conv.assignedTo || 'Unassigned',
    status: conv.status
  }))
]