
export enum Faculty {
  FSTP = "Faculty of Defence Science and Technology",
  FK = "Faculty of Engineering",
  FPPP = "Faculty of Defence Studies and Management",
  AKK = "Defence Fitness Academy",
  FPKP = "Faculty of Defence Medicine and Health",
  UU = "University Subjects"
}

export interface User {
  id: string;
  fullName: string;
  matricNumber: string;
  email: string;
  phoneNumber: string;
  faculty: Faculty;
  isVerified: boolean;
  password?: string;
}

export interface Book {
  id: string;
  sellerId: string;
  sellerName: string;
  title: string;
  author: string;
  subjectCode: string;
  price: number;
  condition: string;
  faculty: Faculty;
  bookImageUrl: string;
  qrCodeImageUrl: string;
  createdAt: number;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  bookId: string;
  text: string;
  timestamp: number;
}

export interface ChatSession {
  participantId: string;
  participantName: string;
  bookId: string;
  bookTitle: string;
  lastMessage: string;
  timestamp: number;
}
